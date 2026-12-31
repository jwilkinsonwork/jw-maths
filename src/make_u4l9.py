# Builds u4-l9.json: Year 8 Unit 4 Lesson 9, Parallel and perpendicular line graphs (parallel lines have equal gradients; perpendicular gradients multiply to −1)
# Content adapted from J's earlier L9 (l9.json): the worked examples, misconceptions, problem (the zebra crossing) and hinge questions are his.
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
def perp(a, b): return F(a) * F(b) == -1
def nr(m): return -1 / F(m)                         # the negative reciprocal
assert 2 * -2 + 1 == -3 and 3 * 4 - 2 < 13 and 3 * 5 - 2 == 13 and 2 * F(-1, 2) == -1                                                        # Do Now
# cycle 1
assert grad((1, 2), (3, 8)) == 3 and grad((-1, 5), (2, -4)) == -3 and grad((0, 1), (2, 5)) == 2 == grad((0, -3), (2, 1)) and grad((0, 2), (3, -1)) == -1 and grad((0, -2), (3, -4)) == F(-2, 3)
assert grad((0, 1), (2, 7)) == 3                                                                                                                   # mcq 1
assert grad((1, 2), (3, 8)) == 3                                                                                                                   # misconception 1
assert F(6, 3) == 2 and grad((-1, 2), (2, 11)) == 3 and grad((0, 2), (4, 4)) == F(1, 2) and grad((1, 1), (3, 7)) == 3 == grad((0, -2), (2, 4))     # activity
assert 4 - 2 * 3 == -2 and (9 - 5) / (3 - 1) == 2 and grad((0, 0), (6, 4)) == F(2, 3)
assert grad((0, 1), (2, 5)) == 2 == grad((1, 0), (3, 4))                                                                                           # hinge 1
# cycle 2
assert perp(2, F(-1, 2)) and nr(3) == F(-1, 3) and nr(-5) == F(1, 5) and perp(2, F(-1, 2)) and not perp(3, -3) and nr(F(2, 3)) == F(-3, 2) and nr(F(-1, 4)) == 4
assert nr(F(1, 2)) == -2 and perp(2, F(-1, 2)) and not perp(2, -2) and not perp(2, F(1, 2))                                                        # mcqs
assert nr(5) == F(-1, 5) and 5 * F(1, 5) == 1                                                                                                     # misconception 2
assert nr(2) == F(-1, 2) and perp(4, F(-1, 4)) and nr(-3) == F(1, 3) and not perp(2, -2) and nr(F(3, 4)) == F(-4, 3)                            # activity green
assert nr(F(-2, 3)) == F(3, 2) and perp(-3, F(1, 3)) and grad((0, 3), (2, -1)) == -2 and not perp(2, -2) and nr(grad((0, 0), (2, 4))) == F(-1, 2) and perp(4, F(-1, 4))
assert grad((0, 1), (2, 5)) == 2 and grad((0, 1), (3, -1)) == F(-2, 3) and 2 * F(-2, 3) == F(-4, 3) and nr(F(1, 2)) == -2 and nr(nr(F(2, 3))) == F(2, 3)
assert 5 + F(-1, 3) * (0 - 6) == 7 and nr(2) == F(-1, 2)
# problem: the zebra crossing
assert grad((-4, -1), (4, 3)) == F(1, 2) and F(1, 2) * 2 + 1 == 2 and grad((2, 2), (4, 0)) == -1 and F(1, 2) * -1 == F(-1, 2) and nr(F(1, 2)) == -2
assert grad((2, 2), (3, 0)) == -2 == grad((2, 2), (4, -2))
assert nr(F(-2, 5)) == F(5, 2)                                                                                                                     # hinge 2
# practice
assert grad((0, 1), (2, 5)) == 2 == grad((0, -2), (1, 0)) and grad((0, 3), (1, 1)) == -2 and grad((0, -1), (1, -2)) == -1
assert nr(4) == F(-1, 4) and nr(-2) == F(1, 2) and perp(3, F(-1, 3)) and not perp(2, -2)
assert grad((1, 3), (4, 9)) == 2 and grad((-2, 5), (1, -4)) == -3 and nr(F(2, 5)) == F(-5, 2) and nr(F(-3, 4)) == F(4, 3)
assert perp(grad((0, 1), (3, 7)), grad((0, 4), (4, 2))) and not perp(grad((1, 1), (2, 4)), grad((0, 0), (3, 1)))
assert perp(2, F(-1, 2)) and perp(3, F(-1, 3)) and nr(F(1, 3)) == -3 and nr(F(-1, 2)) == 2
assert perp(grad((4, 2), (0, 0)), grad((4, 2), (3, 4))) and not perp(grad((1, 1), (5, 3)), grad((1, 1), (2, 4)))
assert nr(4) == F(-1, 4) and nr(3) == F(-1, 3)
# exit
assert nr(-4) == F(1, 4) and grad((0, 1), (2, 7)) == 3 and perp(5, F(-1, 5))

G6 = (-6, 6, 1)
def nf(v): return int(v) if float(v).is_integer() else v
def pt(x, y, lab=True, color="accent2", left=None): x, y = nf(x), nf(y); return P(x, y, label=(f"({x}, {y})".replace("-", "−") if lab else None), color=color, left=(x > 2) if left is None else left)
def TRI(x1, y1, x2, y2, color="accent1"):
    return {"x1": x1, "y1": y1, "x2": x2, "y2": y2, "color": color, "runL": f"+{x2 - x1}", "riseL": f"+{y2 - y1}" if y2 >= y1 else f"−{y1 - y2}"}
# two lettered lines through marked points
def TWO(A, B, la=(None, None), lb=(None, None), extra=None):
    (pa, qa), (pb, qb) = A, B
    ma, mb = grad(pa, qa), grad(pb, qb)
    g = cg(G6, G6, lines=[LN4(m=float(ma), c=float(pa[1] - ma * pa[0]), label="A", lx=la[0], ly=la[1]), LN4(m=float(mb), c=float(pb[1] - mb * pb[0]), color="accent1", label="B", lx=lb[0], ly=lb[1])],
           pts=[pt(*pa, lab=False), pt(*qa, lab=False), pt(*pb, lab=False, color="accent1"), pt(*qb, lab=False, color="accent1")])
    if extra: g.update(extra)
    return g

Ld = {
 "id": "U4-L9", "unit": "Year 8 · Linear graphs", "title": "Parallel and perpendicular line graphs",
 "objectives": [
  {"n": "1", "short": "Parallel lines", "head": "Parallel lines have equal gradients",
   "text": "I can tell whether two lines are parallel by comparing their gradients, from equations, from two points or from a graph.",
   "pos": "Be able to identify whether linear graphs are parallel and perpendicular; be able to calculate the gradient of a linear graph", "cycle": "Part 1"},
  {"n": "2", "short": "Perpendicular lines", "head": "Perpendicular lines meet at a right angle",
   "text": "I can find a perpendicular gradient, and tell whether two lines are perpendicular because their gradients multiply to −1.",
   "pos": "Understand perpendicular lines cross at a right angle; be able to identify whether linear graphs are parallel and perpendicular", "cycle": "Part 2"}],
 "timing": TIMING("parallel lines have equal gradients", "perpendicular lines meet at a right angle"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers, set squares. Exit ticket B slips.",
 "prereq": [
  {"title": "Gradient", "remind": "Gradient = change in y ÷ change in x. In y = mx + c it is the coefficient of x.", "eg": "y = 3x − 1 has gradient 3"},
  {"title": "Fractions", "remind": "Any whole number can be written as a fraction over 1.", "eg": "3 = 3/1"},
  {"title": "Multiplying negatives", "remind": "A positive times a negative is negative.", "eg": "2 × (−½) = −1"}],
 "explore": {"title": "parallel and perpendicular lines",
  "intro": "Drag the dots to turn the lines, or type equations. Make B parallel to A, then perpendicular to A, and watch the gradients.",
  "prompts": ["What stays the same when you slide line B up or down?", "Turn B through 90°. What happens to its triangle?", "Multiply the two gradients when the lines are perpendicular. What do you notice?", "Can two lines with gradients 2 and −2 be perpendicular?"]},
 "keywords": [KW["parallel"], KW["perpendicular"], KW["right angle"], KW["reciprocal"], KW["negative reciprocal"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L8 Equation of a line (1)", "q": "Does (−2, −3) lie on y = 2x + 1?", "a": "Yes: 2 × (−2) + 1 = −3"},
  {"tag": "LAST WEEK · Y8 U4 L2 Coordinate grid geometry", "q": "Which line is parallel to the x-axis: x = 3 or y = 3?", "a": "y = 3"},
  {"tag": "LAST MONTH · Y8 U3 L4 Solving inequalities", "q": "What is the largest integer x for which 3x − 2 < 13?", "a": "4, because x < 5"},
  {"tag": "LAST YEAR · Y7 U5 L8 Negative scale factors", "q": "Work out 2 × (−½).", "a": "−1"}],
 "cycles": [
  {"short": "Parallel lines", "title": "Parallel lines have equal gradients", "los": "Objective 1", "sectionAnim": "parallel",
   "concept": {"title": "Same gradient, never meet",
    "points": ["Parallel lines go in the same direction and never meet.",
               "Parallel lines have the same gradient: A, B and C all have gradient 2.",
               "Where the lines cross the y-axis doesn't matter. Only the gradient decides whether lines are parallel."],
    "key": "Parallel lines have equal gradients",
    "graph": cg(G6, G6, lines=[LN4(m=2, c=3, label="A", lx=1.4, ly=4.6), LN4(m=2, c=0, color="accent1", label="B", lx=2.9, ly=4.6), LN4(m=2, c=-3, color="accent2", label="C", lx=4.4, ly=4.6)]),
    "notes": "y = 2x + 3, y = 2x and y = 2x − 3: each goes up 2 for every 1 across."},
   "pairs": [
    {"change": "two equations.",
     "method": {"title": "Are two lines parallel?", "steps": [["Find the gradient of the first line: the coefficient of x.", "y = 3x + 1 has gradient 3"], ["Find the gradient of the second line.", "y = 3x − 4 has gradient 3"], ["Same gradient: parallel. Ignore where they cross the y-axis.", "3 and 3: parallel"]]},
     "ido": {"q": "Are y = 3x + 1 and y = 3x − 4 parallel?", "steps": ["y = 3x + 1 has gradient 3", "y = 3x − 4 has gradient 3", "Same gradient, so parallel"]},
     "wedo": {"q": "Are y = −2x + 5 and y = 2x − 3 parallel?", "steps": ["y = −2x + 5 has gradient −2", "y = 2x − 3 has gradient 2", "Different gradients (the sign matters), so not parallel"]}},
    {"change": "two points.",
     "method": {"title": "Is a line through two points parallel?", "steps": [["Read the gradient of A from its equation.", "y = 3x − 1 has gradient 3"], ["Find the gradient of B from its two points.", "(1, 2) to (3, 8): 6 ÷ 2 = 3"], ["Same gradient: parallel. Different: not parallel.", "3 and 3: parallel"]]},
     "ido": {"q": "Line A is y = 3x − 1. Line B goes through (1, 2) and (3, 8). Are A and B parallel?", "steps": ["A: gradient 3", "B: 6 ÷ 2 = 3", "Same gradient, so parallel"]},
     "wedo": {"q": "Line A is y = −2x + 4. Line B goes through (−1, 5) and (2, −4). Are A and B parallel?", "steps": ["A: gradient −2", "B: −9 ÷ 3 = −3", "Different gradients, so not parallel"]}},
    {"change": "a graph.",
     "method": {"title": "Are two lines on a graph parallel?", "steps": [["Find the gradient of A between two grid points.", "(0, 1) to (2, 5): 4 ÷ 2 = 2"], ["Find the gradient of B the same way.", "(0, −3) to (2, 1): 4 ÷ 2 = 2"], ["Same gradient: parallel. Different: not parallel.", "2 and 2: parallel"]]},
     "ido": {"q": "Are lines A and B parallel?", "steps": ["A: 4 ÷ 2 = 2", "B: 4 ÷ 2 = 2", "Same gradient, so parallel"],
             "graph": TWO(((0, 1), (2, 5)), ((0, -3), (2, 1)), la=(2.4, 5.4), lb=(3.6, 2.4), extra={"tris": [TRI(0, 1, 2, 5, "accent3"), TRI(0, -3, 2, 1)]})},
     "wedo": {"q": "Are lines A and B parallel?", "steps": ["A: −3 ÷ 3 = −1", "B: −2 ÷ 3 = −⅔", "Different gradients, so not parallel"],
              "graph": TWO(((0, 2), (3, -1)), ((0, -2), (3, -4)), la=(-4.4, 5.2), lb=(-5.4, 2.0))}}],
   "cloze": {"text": "Parallel lines have the same {gradient}. The lines y = 4x + 1 and y = 4x − 7 are {parallel}. The lines y = 4x + 1 and y = −4x + 1 have gradients 4 and {−4}, so they are not parallel.",
             "extra": ["1", "perpendicular", "x"]},
   "mcqs": [
    {"q": "Line A goes through (0, 1) and (2, 7). Which line is parallel to A?", "opts": ["y = 3x − 2", "y = 2x + 7", "y = 6x + 1", "y = ⅓x + 4"], "ans": "A",
     "why": ["✓ A's gradient is 6 ÷ 2 = 3", "That uses the numbers in the coordinates: A's gradient is 3", "6 is the change in y: divide it by the change in x", "That is the change in x ÷ the change in y"], "notes": ""},
    {"q": "Which line is parallel to y = 5x − 2?", "opts": ["y = 5 + 5x", "y = 2x − 5", "y = −5x − 2", "y = ⅕x"], "ans": "A",
     "why": ["✓ gradient 5: the x term is 5x", "Gradient 2: the numbers have been swapped", "Gradient −5: the sign matters", "Gradient ⅕: that's the reciprocal"], "notes": ""}],
   "miscons": [
    {"who": "Amir", "task": "Line A goes through (1, 2) and (3, 8). Line B is y = 3x + 5. Are they parallel?",
     "lines": ["A: 8 − 2 = 6, so gradient 6", "B: gradient 3", "6 and 3: not parallel"], "wrong": 0,
     "why": "6 is the change in y. The change in x is 2, so A's gradient is 6 ÷ 2 = 3.",
     "fix": ["A: 6 ÷ 2 = 3", "B: gradient 3", "3 and 3: parallel"], "notes": "The gradient is the change in y divided by the change in x, not the change in y on its own."}],
   "activity": {"title": "Parallel lines", "mins": 7,
    "tiers": {"green": [
       {"q": "Line A has gradient 3. Line B has gradient 3. Are they parallel?", "a": "Yes: the gradients are equal"},
       {"q": "Are y = 4x + 1 and y = −4x + 1 parallel?", "a": "No: gradients 4 and −4"},
       {"q": "Are y = 2x + 5 and y = 5x + 2 parallel?", "a": "No: gradients 2 and 5"},
       {"q": "What is the gradient of any line parallel to y = 7x − 3?", "a": "7"},
       {"q": "Line A has gradient 2. Line B goes up 6 for every 3 across. Are they parallel?", "a": "Yes: 6 ÷ 3 = 2"}],
     "yellow": [
       {"q": "Which two are parallel: y = 2x + 7, y = 7x + 2 or y = 2x − 1?", "a": "y = 2x + 7 and y = 2x − 1"},
       {"q": "Line A is y = 4x + 1. Line B goes through (−1, 2) and (2, 11). Are A and B parallel?", "a": "No: B's gradient is 9 ÷ 3 = 3"},
       {"q": "Find the gradient of the line through (0, 2) and (4, 4).", "a": "½"},
       {"q": "Are y = 3 − 2x and y = −2x + 8 parallel?", "a": "Yes: both have gradient −2"},
       {"q": "Line A goes through (1, 1) and (3, 7). Line B goes through (0, −2) and (2, 4). Are they parallel?", "a": "Yes: both have gradient 3"}],
     "red": [
       {"q": "Write the equation of the line parallel to y = −3x + 4 that goes through (0, 1).", "a": "y = −3x + 1"},
       {"q": "A line parallel to y = 2x + 5 goes through (3, 4). Find y when x = 0.", "a": "−2"},
       {"q": "Are y = 3x + 2 and y = 2 + 3x parallel, not parallel, or the same line?", "a": "The same line"},
       {"q": "The line through (1, k) and (3, 9) is parallel to y = 2x + 1. Find k.", "a": "5"},
       {"q": "Line P has gradient ⅔. Line Q goes through (0, 0) and (6, 4). Are they parallel?", "a": "Yes: 4 ÷ 6 = ⅔"}]}},
   "hinge": {"q": "Line A goes through (0, 1) and (2, 5). Line B goes through (1, 0) and (3, 4). Are they parallel?", "opts": ["Yes: both have gradient 2", "No: they cross the y-axis in different places", "No: A has gradient 2 and B has gradient 4", "You can't tell without the equations"], "ans": "A", "fs": "19",
    "why": ["✓ 4 ÷ 2 = 2 for both", "Where they cross the y-axis doesn't matter", "B goes up 4 while across 2: gradient 2", "Two points give the gradient"], "notes": ""}},
  {"short": "Perpendicular lines", "title": "Perpendicular lines meet at a right angle", "los": "Objective 2", "sectionAnim": "perpendicular",
   "concept": {"title": "Turn the triangle",
    "points": ["Perpendicular lines meet at a right angle (90°). Crossing isn't enough.",
               "Line P goes across 1, up 2. Turn its triangle through 90° and it goes across 2, down 1: line Q has gradient −½.",
               "The perpendicular gradient is the negative reciprocal: flip the gradient and change its sign. The two gradients multiply to −1."],
    "key": "Perpendicular gradients multiply to −1",
    "graph": cg(G6, G6, lines=[LN4(m=2, c=-1, label="P", lx=2.8, ly=5.2), LN4(m=-0.5, c=1.5, color="accent1", label="Q", lx=-5.6, ly=4.6)],
                pts=[pt(1, 1, lab=False, color="accent3")], tris=[TRI(1, 1, 2, 3, "accent3"), TRI(-3, 3, -1, 2)], ras=[{"x": 1, "y": 1, "ax": 1, "ay": 2, "bx": -2, "by": 1}]),
    "notes": "2 × (−½) = −1. Two lines with gradients 2 and −2 cross, but not at a right angle."},
   "pairs": [
    {"change": "one gradient.",
     "method": {"title": "Find a perpendicular gradient", "steps": [["Write the gradient as a fraction.", "3 = 3/1"], ["Flip the fraction.", "3/1 becomes ⅓"], ["Change the sign.", "⅓ becomes −⅓"], ["Check: the two gradients multiply to −1.", "3 × (−⅓) = −1"]]},
     "ido": {"q": "What gradient is perpendicular to 3?", "steps": ["Write 3 as 3/1", "Flip it: ⅓", "Change the sign: −⅓", "Check: 3 × (−⅓) = −1"]},
     "wedo": {"q": "What gradient is perpendicular to −5?", "steps": ["Write −5 as −5/1", "Flip it: −⅕", "Change the sign: ⅕", "Check: −5 × ⅕ = −1"]}},
    {"change": "two equations.",
     "method": {"title": "Are two lines perpendicular?", "steps": [["Find both gradients.", "2 and −½"], ["Multiply the gradients.", "2 × (−½) = −1"], ["−1: perpendicular. Anything else: not perpendicular.", "−1, so perpendicular"]]},
     "ido": {"q": "Are y = 2x + 1 and y = −½x + 3 perpendicular?", "steps": ["Gradients: 2 and −½", "Multiply: 2 × (−½) = −1", "−1, so perpendicular"]},
     "wedo": {"q": "Are y = 3x − 4 and y = −3x + 2 perpendicular?", "steps": ["Gradients: 3 and −3", "Multiply: 3 × (−3) = −9", "Not −1, so not perpendicular"]}},
    {"change": "a fraction.",
     "method": {"title": "Perpendicular to a fraction", "steps": [["Flip the fraction.", "⅔ becomes 3/2"], ["Change the sign.", "−3/2"], ["Check: the product is −1.", "⅔ × (−3/2) = −1"]]},
     "ido": {"q": "What gradient is perpendicular to ⅔?", "steps": ["Flip it: 3/2", "Change the sign: −3/2", "Check: ⅔ × (−3/2) = −1"]},
     "wedo": {"q": "What gradient is perpendicular to −¼?", "steps": ["Flip it: −4", "Change the sign: 4", "Check: −¼ × 4 = −1"]}}],
   "cloze": {"text": "Perpendicular lines meet at a {right angle}. To find a perpendicular gradient, flip the gradient and change its {sign}. Perpendicular gradients multiply to {−1}.",
             "extra": ["parallel", "1", "y-axis"]},
   "mcqs": [
    {"q": "Which gradient is perpendicular to ½?", "opts": ["−2", "½", "−½", "2"], "ans": "A",
     "why": ["✓ flip ½ to 2, then change the sign", "That's parallel", "Only the sign changed: flip it too", "Only flipped: change the sign too"], "notes": ""},
    {"q": "Which pair of lines is perpendicular?", "opts": ["y = 2x and y = −½x", "y = 2x and y = −2x", "y = 2x and y = 2x − 3", "y = 2x and y = ½x"], "ans": "A",
     "why": ["✓ 2 × (−½) = −1", "2 × (−2) = −4, not −1", "Same gradient: parallel", "2 × ½ = 1, not −1"], "notes": "y = 2x and y = −2x look symmetrical, but they meet at about 53°, not 90°."}],
   "miscons": [
    {"who": "Mia", "task": "Find the gradient of a line perpendicular to y = 5x − 1.",
     "lines": ["The gradient is 5", "Flip it: ⅕", "So the perpendicular gradient is ⅕"], "wrong": 2,
     "why": "Flip it and change the sign. Check: 5 × ⅕ = 1, not −1.",
     "fix": ["The gradient is 5", "Flip it: ⅕", "Change the sign: −⅕"], "notes": "Both steps: flip and change the sign. The check (multiply to −1) catches a missed step."}],
   "activity": {"title": "Perpendicular lines", "mins": 7,
    "tiers": {"green": [
       {"q": "What gradient is perpendicular to 2?", "a": "−½"},
       {"q": "Work out 4 × (−¼). Are 4 and −¼ perpendicular gradients?", "a": "Yes: 4 × (−¼) = −1"},
       {"q": "What gradient is perpendicular to −3? Give it as a fraction.", "a": "⅓"},
       {"q": "Are y = 2x + 1 and y = −2x + 4 perpendicular?", "a": "No: 2 × (−2) = −4"},
       {"q": "What gradient is perpendicular to ¾? Give it as a fraction.", "a": "−4/3"}],
     "yellow": [
       {"q": "What gradient is perpendicular to −⅔?", "a": "3/2"},
       {"q": "Are y = −3x + 2 and y = ⅓x − 1 perpendicular?", "a": "Yes: −3 × ⅓ = −1"},
       {"q": "Line A is y = 2x + 1. Line B goes through (0, 3) and (2, −1). Are A and B perpendicular?", "a": "No: B's gradient is −2, and 2 × (−2) = −4"},
       {"q": "Line A goes through (0, 0) and (2, 4). What gradient is perpendicular to A?", "a": "−½"},
       {"q": "Which line is perpendicular to y = 4x − 1: y = 4x + 2, y = −4x + 1 or y = −¼x + 3?", "a": "y = −¼x + 3"}],
     "red": [
       {"q": "Line A goes through (0, 1) and (2, 5). Line B goes through (0, 1) and (3, −1). Are they perpendicular?", "a": "No: 2 × (−⅔) = −4/3"},
       {"q": "Write the equation of the line perpendicular to y = ½x − 1 that goes through (0, 3).", "a": "y = −2x + 3"},
       {"q": "Line A has gradient ⅔. Line B is perpendicular to A. Line C is perpendicular to B. What is the gradient of C? Give it as a fraction.", "a": "⅔: B has −3/2, so C is parallel to A"},
       {"q": "A line perpendicular to y = 3x + 1 goes through (6, 5). Find y when x = 0.", "a": "7"},
       {"q": "The lines y = kx + 1 and y = 2x − 3 are perpendicular. Find k.", "a": "−½"}]}},
   "problem": {"title": "The zebra crossing",
    "context": "A town map is drawn on a grid. High Street runs through (−4, −1) and (4, 3). A zebra crossing must meet High Street at a right angle at the bus stop, B (2, 2). Sam says the crossing should go from B to S (4, 0).",
    "question": "(a) Find the gradient of High Street. (b) Find the gradient of Sam's crossing, from B to S. (c) Is Sam right? (d) What gradient must the crossing have?",
    "think": ["What is the gradient of High Street?", "What is the gradient from B to S?", "Do the two gradients multiply to −1?"],
    "graph": cg(G6, G6, lines=[LN4(m=0.5, c=1, label="High Street", lx=-5.9, ly=-2.9)], pts=[P(2, 2, label="B", color="accent3"), P(4, 0, label="S", color="accent1")], segs=[{"x1": 2, "y1": 2, "x2": 4, "y2": 0, "color": "accent1", "dash": True}]),
    "answer": ["(a) High Street: up 4 while across 8, so gradient ½.", "(b) From (2, 2) to (4, 0): −2 ÷ 2 = −1.", "(c) No: ½ × (−1) = −½, not −1, so Sam's crossing is not at a right angle.", "(d) Flip ½ to 2 and change the sign: −2. From B go across 1, down 2: the crossing could end at (3, 0) or (4, −2)."],
    "notes": "Sam's crossing looks about right, but only the gradients can show a right angle."},
   "hinge": {"q": "A line has gradient −⅖. Which gradient is perpendicular to it?", "opts": ["5/2", "⅖", "−5/2", "−⅖"], "ans": "A", "fs": "30",
    "why": ["✓ −⅖ × 5/2 = −1", "Only the sign changed: flip it too", "Only flipped: change the sign too", "That's parallel"], "notes": "Reteach with the turned triangle if more than a quarter miss it."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Are y = 6x − 1 and y = 6x + 4 parallel?", "Yes: both have gradient 6", ["First: 6", "Second: 6", "Same: parallel"],
        tw("Are y = 3x + 2 and y = 2x + 3 parallel?", "No: gradients 3 and 2", ["First: 3", "Second: 2", "Different: not parallel"])),
   item("LO1", "What is the gradient of any line parallel to y = −4x + 9?", "−4", ["The x term is −4x", "Gradient −4", "Parallel: the same, −4"],
        tw("What is the gradient of any line parallel to y = 2 − x?", "−1", ["The x term is −x", "Gradient −1", "Parallel: −1"])),
   item("LO1", "Find the gradients of lines A and B. Are they parallel?", "Yes: both have gradient 2", ["A: 4 ÷ 2 = 2", "B: 2 ÷ 1 = 2", "Same: parallel"],
        tw("Find the gradients of lines A and B. Are they parallel?", "No: A has −2 and B has −1", ["A: −2 ÷ 1 = −2", "B: −1 ÷ 1 = −1", "Different: not parallel"], graph=TWO(((0, 3), (1, 1)), ((0, -1), (1, -2)), la=(-1.6, 5.4), lb=(-5.4, 3.4))),
        graph=TWO(((0, 1), (2, 5)), ((0, -2), (1, 0)), la=(2.4, 5.4), lb=(3.4, 2.6))),
   item("LO2", "What gradient is perpendicular to 4?", "−¼", ["4 = 4/1", "Flip: ¼", "Change the sign: −¼"],
        tw("What gradient is perpendicular to −2?", "½", ["−2 = −2/1", "Flip: −½", "Change the sign: ½"])),
   item("LO2", "Are y = 3x + 1 and y = −⅓x + 5 perpendicular?", "Yes: 3 × (−⅓) = −1", ["Gradients 3 and −⅓", "3 × (−⅓) = −1", "Perpendicular"],
        tw("Are y = 2x and y = −2x + 1 perpendicular?", "No: 2 × (−2) = −4", ["Gradients 2 and −2", "2 × (−2) = −4", "Not −1: no"]))],
  "silver": [
   item("LO1", "Line A goes through (1, 3) and (4, 9). Is it parallel to y = 2x − 7?", "Yes: 6 ÷ 3 = 2", ["A: 6 ÷ 3 = 2", "y = 2x − 7: 2", "Same: parallel"],
        tw("Line A goes through (−2, 5) and (1, −4). Is it parallel to y = 3x?", "No: A's gradient is −9 ÷ 3 = −3", ["A: −9 ÷ 3 = −3", "y = 3x: 3", "Different: no"])),
   item("LO2", "What gradient is perpendicular to ⅖?", "−5/2", ["Flip: 5/2", "Change the sign: −5/2", "⅖ × (−5/2) = −1"],
        tw("What gradient is perpendicular to −¾?", "4/3", ["Flip: −4/3", "Change the sign: 4/3", "−¾ × 4/3 = −1"])),
   item("LO2", "Line A goes through (0, 1) and (3, 7). Line B goes through (0, 4) and (4, 2). Are they perpendicular?", "Yes: 2 × (−½) = −1", ["A: 6 ÷ 3 = 2", "B: −2 ÷ 4 = −½", "Product −1: yes"],
        tw("Line A goes through (1, 1) and (2, 4). Line B goes through (0, 0) and (3, 1). Are they perpendicular?", "No: 3 × ⅓ = 1", ["A: 3", "B: ⅓", "Product 1: no"])),
   item("LO1", "Write the equation of the line parallel to y = 5x + 2 that goes through (0, −3).", "y = 5x − 3", ["Parallel: gradient 5", "Through (0, −3)", "y = 5x − 3"],
        tw("Write the equation of the line parallel to y = −x + 4 that goes through (0, 6).", "y = −x + 6", ["Parallel: gradient −1", "Through (0, 6)", "y = −x + 6"])),
   item("LO2", "Which two are perpendicular: y = 2x + 1, y = −2x + 3 or y = −½x − 4?", "y = 2x + 1 and y = −½x − 4", ["Gradients 2, −2, −½", "2 × (−½) = −1", "The first and the third"],
        tw("Which two are perpendicular: y = 3x, y = ⅓x + 2 or y = −⅓x − 1?", "y = 3x and y = −⅓x − 1", ["Gradients 3, ⅓, −⅓", "3 × (−⅓) = −1", "The first and the third"]))],
  "gold": [
   item("LO2", "Write the equation of the line perpendicular to y = ⅓x + 2 that goes through (0, 5).", "y = −3x + 5", ["Gradient ⅓", "Perpendicular: −3", "y = −3x + 5"],
        tw("Write the equation of the line perpendicular to y = −½x that goes through (0, −1).", "y = 2x − 1", ["Gradient −½", "Perpendicular: 2", "y = 2x − 1"])),
   item("LO2", "Is the triangle with corners (0, 0), (4, 2) and (3, 4) right-angled at (4, 2)?", "Yes: ½ × (−2) = −1", ["(4, 2) to (0, 0): ½", "(4, 2) to (3, 4): −2", "Product −1: yes"],
        tw("Is the triangle with corners (1, 1), (5, 3) and (2, 4) right-angled at (1, 1)?", "No: ½ × 3 = 3/2", ["(1, 1) to (5, 3): ½", "(1, 1) to (2, 4): 3", "Product 3/2: no"])),
   item("LO1", "Explain why y = 4x + 1 and 2y = 8x + 5 are parallel.", "2y = 8x + 5 gives y = 4x + 2.5: both have gradient 4", ["Divide by 2", "y = 4x + 2.5", "Both gradient 4"],
        tw("Explain why y = 3x − 1 and y − 3x = 7 are parallel.", "y − 3x = 7 gives y = 3x + 7: both have gradient 3", ["Add 3x", "y = 3x + 7", "Both gradient 3"])),
   item("LO2", "Line B is perpendicular to line A, and line C is perpendicular to line B. What can you say about A and C? Explain.", "They are parallel: flipping and changing the sign twice gives A's gradient back", ["A: m", "B: −1/m", "C: m again: parallel"],
        tw("Lines P and Q are both perpendicular to y = 2x + 1. What can you say about P and Q?", "They are parallel: both have gradient −½", ["Perpendicular to 2: −½", "P and Q: both −½", "Parallel"])),
   item("LO2", "The lines y = kx − 2 and y = 4x + 1 are perpendicular. Find k.", "−¼", ["k × 4 = −1", "k = −1 ÷ 4", "k = −¼"],
        tw("The lines y = 3x + 5 and y = kx are perpendicular. Find k.", "−⅓", ["3k = −1", "k = −1 ÷ 3", "k = −⅓"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Are y = 2x − 3 and y = 2x + 5 parallel?", "a": "Yes: both have gradient 2"},
           {"q": "What gradient is perpendicular to −4?", "a": "¼"}],
 "exitB": [{"q": "Line A goes through (0, 1) and (2, 7). Is it parallel to y = 3x − 2?", "a": "Yes: 6 ÷ 2 = 3"},
           {"q": "Are y = 5x + 1 and y = −⅕x − 2 perpendicular?", "a": "Yes: 5 × (−⅕) = −1"}],
 "plenary": {"q": "How can you tell from the gradients whether two lines are parallel, perpendicular or neither?",
   "follow": "Next lesson: the equation of a line (2), with the gradient and the y-intercept.",
   "graph": cg(G6, G6, lines=[LN4(m=2, c=-1), LN4(m=2, c=3, color="accent2"), LN4(m=-0.5, c=1.5, color="accent1")], ras=[{"x": 1, "y": 1, "ax": 1, "ay": 2, "bx": -2, "by": 1}]),
   "notes": "Same gradient: parallel. Gradients multiply to −1: perpendicular. Anything else: neither."},
}
save(Ld, "u4-l9")
