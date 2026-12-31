# Builds u4-l12.json: Year 8 Unit 4 Lesson 12, Shared coordinates (checking points on a line in any form; the points two lines share: Venn diagrams, axis crossings, parallel lines)
# Content adapted from J's earlier L12 (l12.json): the worked examples, misconceptions, multiple choice, hinge questions, practice, exit tickets and problem (two taxi firms) are his.
import sys, json; sys.path.insert(0, "/home/claude/web/u4lib")
from common import *
from fractions import Fraction as F

KWJ = {k["word"].lower(): k for k in json.load(open("/home/claude/web/l12.json"))["keywords"]}  # J's key words for this lesson, with his translations

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def on(a, b, c, p): return a * p[0] + b * p[1] == c        # is p on ax + by = c?
def onm(m, c, p): return m * p[0] + c == p[1]               # is p on y = mx + c?
def meet(m1, c1, m2, c2): x = F(c2 - c1, m1 - m2); return (x, m1 * x + c1)
def reg(L1, L2, p): a, b = L1(p), L2(p); return "mid" if a and b else "left" if a else "right" if b else "out"
# Do Now
assert onm(3, -2, (3, 7)) and [x for x in range(-5, 10) if 3 * x + 2 < 14][-1] == 3 and -3 * (4 + -6) == 6
# cycle 1 worked examples
assert onm(3, -1, (2, 5)) and not onm(-2, 1, (-3, 8)) and on(1, 1, 7, (3, 4)) and not on(1, 1, 6, (-2, 9)) and on(2, 3, 12, (3, 2)) and on(3, 5, 7, (4, -1))
assert on(1, 1, 3, (1, 2)) and not on(1, 1, 3, (2, 3))                                                        # concept
assert not on(1, 2, 9, (2, 5)) and on(1, 2, 9, (5, 2))                                                         # Isla's swap hides the mistake
assert [p for p in [(3, 3), (6, 0), (0, 6), (2, 3)] if on(2, 3, 12, p)] == [(6, 0)]                            # mcq 1
assert [p for p in [(1, 3), (-2, 6), (6, -2), (3, -1)] if not onm(-1, 4, p)] == [(3, -1)]                       # mcq 2
assert [p for p in [(0, 1), (1, 0), (3, 0), (0, 3)] if on(4, 3, 3, p)] == [(0, 1)]                             # hinge 1
# cycle 1 activity
assert onm(1, 1, (2, 3)) and on(1, 1, 5, (4, 1)) and not onm(2, 1, (1, 5)) and not onm(-1, 6, (3, 2)) and 3 * 2 - 1 == 5
assert not on(2, 1, 3, (-1, 4)) and on(3, -1, 0, (2, 6)) and on(2, 5, 10, (0, 2)) and on(2, 5, 10, (5, 0)) and onm(-2, 3, (-2, 7))
assert on(1, 2, 8, (4, 2)) and not on(1, 2, 8, (2, 4))
assert on(2, 1, 6, (1, 4)) and not on(2, 1, 6, (2, 3)) and on(4, -1, 9, (3, 3))
assert [(x, y) for x in range(-9, 10) for y in range(-9, 10) if onm(1, 1, (x, y)) and on(1, 1, 5, (x, y))] == [(2, 3)]
assert on(2, 3, 12, (3, 2)) and on(1, 1, 12, (8, 4))
# cycle 2
A1, B1 = (lambda p: onm(2, -2, p)), (lambda p: on(1, 1, 7, p))                                                 # concept and I do
assert [reg(A1, B1, p) for p in [(0, -2), (1, 0), (7, 0), (5, 2), (3, 4), (1, 1)]] == ["left", "left", "right", "right", "mid", "out"]
A2, B2 = (lambda p: onm(3, -2, p)), (lambda p: on(1, 1, 6, p))
assert [reg(A2, B2, p) for p in [(2, 4), (1, 1), (4, 4)]] == ["mid", "left", "out"]
assert F(6, 3) == 2 and F(-12, -4) == 3 and F(8, 2) == 4                                                       # axis crossings (I do, we do: 4x + 6 = 0 etc.)
assert F(8 - 0, 2) == 4                                                                                         # Sam: x + 2y = 8 crosses the x-axis at (8, 0)
assert -4 == 2 * 0 - 4                                                                                          # mcq: y = 2x − 4 meets the y-axis at (0, −4)
assert F(6, 3) == 2                                                                                             # hinge 2: 3x + y = 6, y = 0
# cycle 2 activity
A3, B3 = (lambda p: onm(1, 3, p)), (lambda p: on(1, 1, 9, p))
assert [reg(A3, B3, p) for p in [(3, 6), (0, 3), (9, 0)]] == ["mid", "left", "right"] and F(6, 2) == 3
A4, B4 = (lambda p: onm(2, -1, p)), (lambda p: on(2, 1, 7, p))
assert [reg(A4, B4, p) for p in [(2, 3), (0, 7), (1, 1)]] == ["mid", "right", "left"]
assert F(-4, 2) == -2 and (F(12, 3), F(12, 2)) == (4, 6) and F(8, 2) == 4                                       # 2y = 8x − 4 is y = 4x − 2; intercepts of 2x + 3y = 12; y = 2x − 8
assert onm(3, 2, (2, 8)) and onm(1, 6, (2, 8)) and onm(3, 2, (1, 5)) and not onm(1, 6, (1, 5))
assert meet(2, 0, -1, 6) == (2, 4) and meet(1, 1, -2, 10) == (3, 4) and onm(-2, 3, (0, 3)) and onm(1, 3, (0, 3))
assert (F(12, 3), F(12, -4)) == (4, -3)                                                                         # 3x − 4y = 12
# problem: two taxi firms (Speedy C = 2d + 3, City C − d = 6)
SP, CI = (lambda p: onm(2, 3, p)), (lambda p: on(-1, 1, 6, p))
assert [reg(SP, CI, p) for p in [(3, 9), (4, 11), (5, 11), (2, 9)]] == ["mid", "left", "right", "out"]
assert meet(2, 3, 1, 6) == (3, 9) and (2 * 6 + 3, 6 + 6) == (15, 12)
# practice
assert [p for p in [(1, 1), (2, 4), (0, -2), (3, 6), (-1, -5)] if not onm(3, -2, p)] == [(3, 6)]
assert [p for p in [(0, 1), (2, 5), (3, 6), (-1, -1), (4, 9)] if not onm(2, 1, p)] == [(3, 6)]
assert [reg(A3, B3, p) for p in [(3, 6), (0, 3), (2, 5), (9, 0), (4, 5), (1, 1)]] == ["mid", "left", "left", "right", "right", "out"]
A5, B5 = (lambda p: onm(1, 4, p)), (lambda p: on(1, 1, 6, p))
assert [reg(A5, B5, p) for p in [(1, 5), (0, 4), (6, 0), (2, 4), (3, 3)]] == ["mid", "left", "right", "right", "right"]
assert [reg(lambda p: onm(4, 1, p), lambda p: onm(4, -2, p), p) for p in [(0, 1), (1, 5), (0, -2), (1, 2)]] == ["left", "left", "right", "right"]
assert [reg(lambda p: onm(2, 3, p), lambda p: onm(2, -1, p), p) for p in [(0, 3), (1, 5), (0, -1), (2, 3)]] == ["left", "left", "right", "right"]
assert F(4, 2) == 2 and F(9, 3) == 3
assert [p for p in [(0, 6), (4, 0), (2, 3), (1, 4), (-2, 9)] if not on(3, 2, 12, p)] == [(1, 4)]
assert [p for p in [(0, 4), (10, 0), (5, 2), (3, 3), (-5, 6)] if not on(2, 5, 20, p)] == [(3, 3)]
assert [reg(A4, B4, p) for p in [(2, 3), (0, -1), (3, 5), (0, 7), (1, 5), (4, -1), (3, 2)]] == ["mid", "left", "left", "right", "right", "right", "out"]
A6, B6 = (lambda p: onm(3, -1, p)), (lambda p: on(1, 1, 3, p))
assert [reg(A6, B6, p) for p in [(1, 2), (0, -1), (2, 5), (0, 3), (3, 0), (2, 2)]] == ["mid", "left", "left", "right", "right", "out"]
assert on(3, 2, 12, (4, 0)) and on(3, 2, 12, (0, 6)) and onm(2, -4, (2, 0)) and on(1, -1, 4, (4, 0)) and on(1, -1, 4, (0, -4))
assert on(2, 1, 8, (4, 0)) and on(2, 1, 8, (0, 8)) and onm(3, -6, (2, 0)) and on(1, -2, 4, (4, 0)) and on(1, -2, 4, (0, -2))
assert [p for p in [(-3, 5), (F(3, 2), -1), (0, 1), (3, -2)] if not on(4, 3, 3, p)] == [(3, -2)]
assert [p for p in [(-1, 2), (1, 1), (F(1, 2), F(5, 4)), (3, 1)] if not on(2, 4, 6, p)] == [(3, 1)]
def three(A, B, C, pts): return [("".join(k for k, f in (("A", A), ("B", B), ("C", C)) if f(p)) or "-") for p in pts]
assert three(lambda p: onm(1, 2, p), lambda p: onm(-1, 4, p), lambda p: p[1] == 3, [(1, 3), (0, 2), (0, 4), (5, 3), (2, 4), (3, 1), (4, 4)]) == ["ABC", "A", "B", "C", "A", "B", "-"]
assert three(lambda p: onm(1, 1, p), lambda p: onm(-1, 5, p), lambda p: p[0] == 2, [(2, 3), (0, 1), (5, 0), (2, 0), (1, 2), (3, 3)]) == ["ABC", "A", "B", "C", "A", "-"]
assert F(-2, 3) == F(-4, 6) and F(-1, 2) == F(-3, 6)                                                           # rearranged gradients: parallel
assert [k for k in range(-9, 10) if 3 * k + 2 * k == 15] == [3] and [k for k in range(-9, 10) if 2 * k + 3 * k == 20] == [4]
assert [m for m in range(-9, 10) if 2 * m + 5 == -1] == [-3] and [m for m in range(-9, 10) if 3 * m - 2 == 10] == [4]
assert meet(2, 1, -1, 7) == (2, 5) and meet(3, -1, -1, 11) == (3, 8)
# exit
assert onm(-2, 3, (-2, 7)) and not on(2, 5, 11, (4, 1)) and F(6, 2) == 3 and onm(-2, 3, (-3, 9)) and not on(3, 4, 15, (2, 3)) and F(12, 3) == 4

G6 = (-6, 6, 1)
def V(a, b, **k): return {"venn": {"a": a, "b": b, **k}}

Ld = {
 "id": "U4-L12", "unit": "Year 8 · Linear graphs", "title": "Shared coordinates",
 "objectives": [
  {"n": "1", "short": "Check points", "head": "Check whether a point is on a line",
   "text": "I can check whether a point is on a line by substituting, whatever form the equation is in.",
   "pos": "Be able to check if a point lies on a linear graph by substitution (with equations not written in y = mx + c form)", "cycle": "Part 1"},
  {"n": "2", "short": "Shared points", "head": "Find the points two lines share",
   "text": "I can sort points into a Venn diagram for two lines, find where a line crosses an axis, and explain why parallel lines share no points.",
   "pos": "Use substitution to find shared points: Venn diagrams, intercepts and parallel lines", "cycle": "Part 2"}],
 "timing": TIMING("check points in any form of equation", "shared points and Venn diagrams"), "pace": PACE,
 "resources": "Mini whiteboards. Printed two-circle Venn diagrams. Exit ticket B slips.",
 "prereq": [
  {"title": "Read a coordinate", "remind": "(x, y): the first number is x, the second is y.", "eg": "(2, 5): x = 2 and y = 5"},
  {"title": "Substitute into an expression", "remind": "Replace each letter with its value. Multiply before you add.", "eg": "2x + 3y when x = 3 and y = 2:\n2 × 3 + 3 × 2 = 6 + 6 = 12"},
  {"title": "Solve a simple equation", "remind": "Do the same to both sides to get the letter on its own.", "eg": "3x − 6 = 0:\n3x = 6, so x = 2"}],
 "explore": {"title": "the shared points finder",
  "intro": "Click any grid point. The finder substitutes it into both equations and drops it into the Venn diagram. Change line B to see what happens. Work through the challenges.",
  "prompts": ["Click (3, 4). Which equation does it make true? Where does it go in the Venn diagram?", "Click three points on line B only. Where do they all go?",
              "Switch B to y = 2x + 3. Why can nothing go in the middle?", "Switch B to the x-axis. Which point goes in the middle now?"]},
 "keywords": [KWJ["substitute"], KWJ["satisfy"], KWJ["intersection"], KWJ["venn diagram"], KWJ["x-intercept"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L11 Equation of a line (3)", "q": "Write the equation of the horizontal line through (2, −5).", "a": "y = −5"},
  {"tag": "LAST WEEK · Y8 U4 L8 Equation of a line (1)", "q": "Is (3, 7) on the line y = 3x − 2?", "a": "Yes: 3 × 3 − 2 = 7"},
  {"tag": "LAST MONTH · Y8 U3 L4 Solving inequalities", "q": "Solve 3x + 2 < 14.", "a": "x < 4"},
  {"tag": "LAST YEAR · Y7 U5 L12 Axioms and negative numbers", "q": "Work out −3 × (4 + −6).", "a": "−3 × −2 = 6"}],
 "cycles": [
  {"short": "Check points", "title": "Check whether a point is on a line", "los": "Objective 1", "sectionAnim": "check",
   "concept": {"title": "Does it make the equation true?",
    "points": ["A point is on a line exactly when its coordinates make the equation true.",
               "(1, 2) and x + y = 3: substitute x = 1 and y = 2. 1 + 2 = 3. True, so (1, 2) is on the line.",
               "(2, 3): 2 + 3 = 5, not 3. False, so (2, 3) is not on the line, even though it looks close. This works for any form of equation."],
    "key": "Substitute both coordinates, x first, then y. Both sides equal: on the line. Not equal: not on it.",
    "graph": cg(G6, G6, lines=[LN4(m=-1, c=3, label="x + y = 3", lx=3.3, ly=0.9)], pts=[P(1, 2, label="(1, 2) ✓", color="accent2"), P(2, 3, label="(2, 3) ✗")]),
    "notes": "Ask: how could we check (3, 4) without the graph? Then show a point that looks close but isn't on the line."},
   "pairs": [
    {"change": "a negative x, and a point that is not on the line.",
     "method": {"title": "Check if a point is on y = mx + c", "steps": [["Write down x and y from the coordinate.", "(2, 5): x = 2, y = 5"], ["Substitute x into the right-hand side.", "3 × 2 − 1"], ["Work it out.", "6 − 1 = 5"], ["Same as y? On the line. Different? Not on it.", "5 = 5, so on the line"]]},
     "ido": {"q": "Is (2, 5) on the line y = 3x − 1?", "steps": ["x = 2, y = 5", "3 × 2 − 1 = 5", "5 = 5, so yes: on the line"]},
     "wedo": {"q": "Is (−3, 8) on the line y = −2x + 1?", "steps": ["x = −3, y = 8", "−2 × (−3) + 1 = 7", "7 is not 8, so no"]}},
    {"change": "a negative coordinate and a different total.",
     "method": {"title": "Check a point on x + y = k", "steps": [["Write down x and y.", "(3, 4): x = 3, y = 4"], ["Substitute both into the left-hand side.", "3 + 4"], ["Work it out.", "= 7"], ["Compare with the right-hand side.", "7 = 7, so on the line"]]},
     "ido": {"q": "Is (3, 4) on the line x + y = 7?", "steps": ["x = 3, y = 4", "3 + 4 = 7", "7 = 7, so on the line"]},
     "wedo": {"q": "Is (−2, 9) on the line x + y = 6?", "steps": ["x = −2, y = 9", "−2 + 9 = 7", "7 is not 6, so not on the line"]}},
    {"change": "different coefficients and a negative y.",
     "method": {"title": "Check a point in any other form", "steps": [["Write down x and y.", "(3, 2): x = 3, y = 2"], ["Substitute: each number multiplies its letter.", "2 × 3 + 3 × 2"], ["Multiply first, then add.", "6 + 6 = 12"], ["Compare with the right-hand side.", "12 = 12, so on the line"]]},
     "ido": {"q": "Is (3, 2) on the line 2x + 3y = 12?", "steps": ["x = 3, y = 2", "2 × 3 + 3 × 2 = 6 + 6 = 12", "12 = 12, so on the line"]},
     "wedo": {"q": "Is (4, −1) on the line 3x + 5y = 7?", "steps": ["x = 4, y = −1", "3 × 4 + 5 × (−1) = 12 − 5 = 7", "7 = 7, so on the line"]}}],
   "cloze": {"text": "To check if a point is on a line, {substitute} its coordinates into the equation. If both sides are {equal}, the point {satisfies} the equation, so it is on the line. In (2, 5), x = {2} and y = {5}.",
             "extra": ["different", "multiply", "7"]},
   "mcqs": [
    {"q": "Which point lies on 2x + 3y = 12?", "opts": ["(3, 3)", "(6, 0)", "(0, 6)", "(2, 3)"], "ans": "B",
     "why": ["6 + 9 = 15", "✓ 12 + 0 = 12", "0 + 18 = 18: coordinates read the wrong way round", "4 + 9 = 13"], "notes": "C usually means x and y were swapped."},
    {"q": "Which point is NOT on y = 4 − x?", "opts": ["(1, 3)", "(−2, 6)", "(6, −2)", "(3, −1)"], "ans": "D",
     "why": ["4 − 1 = 3: on it", "4 − (−2) = 6: on it", "4 − 6 = −2: on it", "✓ 4 − 3 = 1, not −1"], "notes": "B or C chosen means trouble with negatives: rehearse 4 − (−2)."}],
   "miscons": [
    {"who": "Isla", "task": "Is (2, 5) on the line x + 2y = 9?",
     "lines": ["(2, 5), so x = 5 and y = 2", "x + 2y = 5 + 2 × 2", "= 5 + 4 = 9", "9 = 9", "answer: yes, it's on the line"], "wrong": 0,
     "why": "The coordinates are swapped: in (2, 5), x = 2 and y = 5. The swap happened to give 9, which hid the mistake.",
     "fix": ["x = 2, y = 5", "2 + 2 × 5 = 12", "12 is not 9, so no: it's not on the line"], "notes": "Ask: which number in a coordinate is x? Then check: does a wrong method ever give a right-looking answer?"}],
   "activity": {"title": "Check and generate points", "mins": 7,
    "tiers": {"green": [
       {"q": "Is (2, 3) on y = x + 1? Put x = 2 into x + 1: do you get 3?", "a": "2 + 1 = 3, so yes"},
       {"q": "Is (4, 1) on x + y = 5? Add the coordinates: do you get 5?", "a": "4 + 1 = 5, so yes"},
       {"q": "Is (1, 5) on y = 2x + 1?", "a": "2 × 1 + 1 = 3, not 5, so no"},
       {"q": "Is (3, 2) on y = 6 − x?", "a": "6 − 3 = 3, not 2, so no"},
       {"q": "The point (2, y) is on y = 3x − 1. Find y.", "a": "3 × 2 − 1 = 5"}],
     "yellow": [
       {"q": "Is (−1, 4) on 2x + y = 3?", "a": "−2 + 4 = 2, not 3, so no"},
       {"q": "Is (2, 6) on 3x − y = 0?", "a": "6 − 6 = 0, so yes"},
       {"q": "On 2x + 5y = 10, find y when x = 0, and x when y = 0.", "a": "y = 2 and x = 5: (0, 2) and (5, 0)"},
       {"q": "Is (−2, 7) on y = 3 − 2x?", "a": "3 − 2 × (−2) = 7, so yes"},
       {"q": "Which point is on x + 2y = 8: (2, 4) or (4, 2)?", "a": "(4, 2): 4 + 4 = 8. (2, 4) gives 10"}],
     "red": [
       {"q": "The graph shows 2x + y = 6. Are A and B on it? Check by substituting.", "qText": "The line 2x + y = 6 is drawn. A is (1, 4) and B is (2, 3). Are A and B on it? Check by substituting.", "a": "A: 2 + 4 = 6, on it. B: 4 + 3 = 7, not on it"},
       {"q": "The point (k, 3) is on 4x − y = 9. Find k.", "a": "4k − 3 = 9, so k = 3"},
       {"q": "Find a point with whole-number coordinates that is on both y = x + 1 and x + y = 5.", "a": "(2, 3): 2 + 1 = 3 and 2 + 3 = 5"},
       {"q": "The point (3, k) is on 2x + 3y = 12. Find k.", "a": "6 + 3k = 12, so k = 2"},
       {"q": "The point (2k, k) is on x + y = 12. Find k.", "a": "3k = 12, so k = 4: the point is (8, 4)"}]},
    "graph": {"tier": "red", **cg((-1, 5, 1), (-1, 7, 1), lines=[LN4(m=-2, c=6, label="2x + y = 6", lx=2.4, ly=2.4)], pts=[P(1, 4, label="A", color="accent2"), P(2, 3, label="B", color="accent1")])}},
   "hinge": {"q": "Which point lies on 4x + 3y = 3?", "opts": ["(0, 1)", "(1, 0)", "(3, 0)", "(0, 3)"], "ans": "A", "fs": "26",
    "why": ["✓ 0 + 3 = 3", "4 + 0 = 4", "12 + 0 = 12: matched the 3 instead of substituting", "0 + 9 = 9"], "notes": "C and D suggest the student matched the 3 in the equation instead of substituting. Reteach with Isla's working."}},
  {"short": "Shared points", "title": "Find the points two lines share", "los": "Objective 2", "sectionAnim": "venn",
   "concept": {"title": "Points on both lines",
    "points": ["Left circle: points on y = 2x − 2. Right circle: points on x + y = 7.",
               "The middle holds points on both lines: where they cross. Two different straight lines can share at most one point.",
               "Parallel lines never meet, so their middle is empty. The x-axis is the line y = 0, so where a line crosses it is a shared point too."],
    "key": "Test the point in both equations. Both true: the middle. One true: that circle only. Neither: outside.",
    "graph": V("y = 2x − 2", "x + y = 7", left=["(0, −2)", "(1, 0)"], right=["(7, 0)", "(5, 2)"], mid=["(3, 4)"], out=["(1, 1)"]),
    "notes": "Ask: why is only one point in the middle? Could two different straight lines share two points?"},
   "pairs": [
    {"change": "different lines, including a point that goes outside.",
     "method": {"title": "Sort a point into a Venn diagram", "steps": [["Test the point in the first equation.", "(3, 4) in y = 2x − 2: 2 × 3 − 2 = 4, true"], ["Test the point in the second equation.", "(3, 4) in x + y = 7: 3 + 4 = 7, true"], ["Both true: middle. One true: that circle only. Neither: outside.", "(3, 4) goes in the middle"]]},
     "ido": {"q": "Place (3, 4), (0, −2) and (7, 0) in the Venn diagram for y = 2x − 2 and x + y = 7.", "graph": V("y = 2x − 2", "x + y = 7"), "steps": ["(3, 4): true in both, so the middle", "(0, −2): only y = 2x − 2", "(7, 0): only x + y = 7"]},
     "wedo": {"q": "Place (2, 4), (1, 1) and (4, 4) in the Venn diagram for y = 3x − 2 and x + y = 6.", "graph": V("y = 3x − 2", "x + y = 6"), "steps": ["(2, 4): both, so the middle", "(1, 1): only y = 3x − 2", "(4, 4): neither, so outside"]}},
    {"change": "one equation not in y = mx + c form.",
     "method": {"title": "Spot an empty middle: parallel lines", "steps": [["Write both equations as y = mx + c.", "y = 2x + 1 and y = 2x − 3"], ["Compare the gradients.", "both 2"], ["Same gradient, different c: parallel. They never meet.", "the middle is empty"]]},
     "ido": {"q": "Can any point go in the middle of the Venn diagram for y = 2x + 1 and y = 2x − 3?", "steps": ["gradients 2 and 2", "same gradient, different c: parallel", "no: the middle is empty"]},
     "wedo": {"q": "Can any point go in the middle of the Venn diagram for y = 4x − 1 and 2y = 8x + 6?", "steps": ["2y = 8x + 6 is y = 4x + 3", "gradients 4 and 4: parallel", "no: the middle is empty"]}},
    {"change": "a negative gradient and a different crossing point.",
     "method": {"title": "Find where a line crosses an axis", "steps": [["On the x-axis y = 0. On the y-axis x = 0.", "x-axis, so y = 0"], ["Substitute into the equation.", "0 = 3x − 6"], ["Solve.", "3x = 6, so x = 2"], ["Write the coordinate: it's the shared point.", "(2, 0)"]]},
     "ido": {"q": "What goes in the middle of the Venn diagram for y = 3x − 6 and the x-axis?", "graph": V("y = 3x − 6", "x-axis (y = 0)"), "steps": ["on the x-axis, y = 0", "0 = 3x − 6, so x = 2", "middle: (2, 0)"]},
     "wedo": {"q": "What goes in the middle of the Venn diagram for y = −4x + 12 and the x-axis?", "graph": V("y = −4x + 12", "x-axis (y = 0)"), "steps": ["y = 0", "0 = −4x + 12, so x = 3", "middle: (3, 0)"]}}],
   "cloze": {"text": "The middle of a Venn diagram for two lines holds the points on {both} lines: where they {cross}. Lines with the same {gradient} are {parallel}, so the middle is empty. The x-axis is the line y = {0}, so substitute y = 0 to find where a line crosses it.",
             "extra": ["perpendicular", "y-intercept", "1"]},
   "mcqs": [
    {"q": "A Venn diagram for two straight lines has an empty middle. What must be true?", "opts": ["Same y-intercept", "Same gradient", "They're perpendicular", "One is horizontal"], "ans": "B",
     "why": ["They'd meet on the y-axis", "✓ Parallel lines never meet", "Perpendicular lines cross", "A horizontal line crosses any sloping line"], "notes": "A, C and D all describe lines that do meet."},
    {"q": "Which point goes in the middle for y = 2x − 4 and the y-axis?", "opts": ["(2, 0)", "(0, −4)", "(−4, 0)", "(0, 2)"], "ans": "B",
     "why": ["That's where it crosses the x-axis", "✓ On the y-axis x = 0, so y = −4", "Coordinates swapped", "Used the gradient"], "notes": "A is the x-intercept; C swaps the coordinates; D uses the gradient."}],
   "miscons": [
    {"who": "Sam", "task": "Where does x + 2y = 8 cross the x-axis?",
     "lines": ["on the x-axis, x = 0", "0 + 2y = 8", "2y = 8, so y = 4", "answer: (0, 4)"], "wrong": 0,
     "why": "On the x-axis it's y that is 0. (0, 4) is where the line crosses the y-axis. Lines 2 to 4 follow from this mistake.",
     "fix": ["on the x-axis, y = 0", "x + 2 × 0 = 8, so x = 8", "answer: (8, 0)"], "notes": "Ask: what are the coordinates of any point on the x-axis? (5, 0), (−2, 0)… so y = 0."}],
   "activity": {"title": "Sort and share", "mins": 7,
    "tiers": {"green": [
       {"q": "Where does (3, 6) go in this Venn diagram?", "qText": "Is (3, 6) on y = x + 3? Is it on x + y = 9? So where does it go in their Venn diagram?", "a": "On both lines: the middle"},
       {"q": "Place (0, 3) in the Venn diagram for y = x + 3 and x + y = 9.", "a": "y = x + 3 only: 0 + 3 = 3, but 0 + 3 is not 9"},
       {"q": "Can any point go in the middle for y = 2x + 1 and y = 2x + 5?", "a": "No: same gradient, so parallel"},
       {"q": "Place (9, 0) in the Venn diagram for y = x + 3 and x + y = 9.", "a": "x + y = 9 only: 9 + 0 = 9, but 9 + 3 is not 0"},
       {"q": "Where does y = 2x − 6 cross the x-axis?", "a": "y = 0: 2x = 6, so (3, 0)"}],
     "yellow": [
       {"q": "Sort (2, 3), (0, 7) and (1, 1) into the Venn diagram for y = 2x − 1 and 2x + y = 7.", "a": "(2, 3): middle. (0, 7): 2x + y = 7 only. (1, 1): y = 2x − 1 only"},
       {"q": "Will y = 4x + 1 and 2y = 8x − 4 share any point? Why?", "a": "No: it is y = 4x − 2, so both have gradient 4"},
       {"q": "Where does 2x + 3y = 12 cross the y-axis? Where does it cross the x-axis?", "a": "y-axis: (0, 4). x-axis: (6, 0)"},
       {"q": "What goes in the middle of the Venn diagram for y = 2x − 8 and the x-axis?", "a": "y = 0: 2x = 8, so (4, 0)"},
       {"q": "Which point goes in the middle for y = 3x + 2 and y = x + 6: (2, 8) or (1, 5)?", "a": "(2, 8): it's on both lines"}],
     "red": [
       {"q": "Find the point that y = 2x and x + y = 6 share.", "a": "x + 2x = 6, so x = 2: (2, 4)"},
       {"q": "Line L has gradient −2 and shares only (0, 3) with y = x + 3. Write the equation of L.", "a": "y = −2x + 3: a different gradient through (0, 3)"},
       {"q": "The Venn diagram for two straight lines has two points in its middle. What can you say about the lines?", "a": "They are the same line: two points fix a line"},
       {"q": "Find the point that y = x + 1 and 2x + y = 10 share.", "a": "2x + x + 1 = 10, so x = 3: (3, 4)"},
       {"q": "Where does 3x − 4y = 12 cross each axis?", "a": "x-axis (4, 0); y-axis (0, −3)"}]},
    "graph": {"tier": "green", **V("y = x + 3", "x + y = 9")}},
   "problem": {"title": "Two taxi firms",
    "context": "Speedy Cabs charge C = 2d + 3. City Cars charge C − d = 6. C is the cost in £ and d is the distance in miles. A fare is a point (d, C). Four fares: (3, 9), (4, 11), (5, 11), (2, 9).",
    "question": "(a) Is there a journey that costs exactly the same with both firms? Find its length. (b) Which firm should a 6-mile journey use?",
    "think": ["Sort the four fares into the Venn diagram. What would a fare in the middle mean?", "A fare in the middle is on both lines. How could you find it without guessing?",
              "For (b), work out C for d = 6 with each firm. City Cars' equation isn't in y = mx + c form: rearrange it, or substitute and solve."],
    "graph": V("Speedy Cabs", "City Cars"),
    "answer": ["Speedy only: (4, 11), since 2 × 4 + 3 = 11. City only: (5, 11), since 11 − 5 = 6. Both: (3, 9), since 2 × 3 + 3 = 9 and 9 − 3 = 6. Neither: (2, 9).",
               "(a) Yes: 3 miles costs £9 with either firm. The middle of the Venn diagram is where the lines cross. Without the fares: 2d + 3 = d + 6, so d = 3.",
               "(b) 6 miles: Speedy costs 2 × 6 + 3 = £15. City Cars: C = 6 + 6 = £12. Use City Cars."],
    "notes": "A fare in the middle is on both lines: the journey where the two firms cost the same."},
   "hinge": {"q": "Where does 3x + y = 6 cross the x-axis?", "opts": ["(0, 6)", "(2, 0)", "(6, 0)", "(0, 2)"], "ans": "B", "fs": "26",
    "why": ["That's where it crosses the y-axis", "✓ y = 0: 3x = 6, so x = 2", "Forgot to divide by 3", "Coordinates swapped"], "notes": "A is the y-intercept; C forgets to divide by 3; D swaps the coordinates. Reteach with Sam's working."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Which of these points lie on y = 3x − 2? (1, 1), (2, 4), (0, −2), (3, 6), (−1, −5)", "On: (1, 1), (2, 4), (0, −2), (−1, −5). Not on: (3, 6), which gives 7", ["Substitute each x into 3x − 2", "(3, 6) gives 7, not 6", "The other four are on it"],
        tw("Which of these points lie on y = 2x + 1? (0, 1), (2, 5), (3, 6), (−1, −1), (4, 9)", "On: (0, 1), (2, 5), (−1, −1), (4, 9). Not on: (3, 6), which gives 7", ["Substitute each x", "(3, 6) gives 7", "The other four are on it"])),
   item("LO1", "Write four coordinates on y = x + 3 and four on x + y = 9.", "For example (0, 3), (1, 4), (2, 5), (−1, 2); and (0, 9), (3, 6), (9, 0), (4, 5)", ["y = x + 3: y is 3 more than x", "x + y = 9: they add to 9", "Four correct for each"],
        tw("Write three coordinates on y = 2x and three on x + y = 4.", "For example (0, 0), (1, 2), (2, 4); and (0, 4), (1, 3), (4, 0)", ["y is double x", "They add to 4", "Three correct for each"])),
   item("LO2", "Venn 1: sort (3, 6), (0, 3), (2, 5), (9, 0), (4, 5), (1, 1). Which point goes in the middle?", "Middle: (3, 6). y = x + 3 only: (0, 3), (2, 5). x + y = 9 only: (9, 0), (4, 5). Outside: (1, 1)", ["Test each point in both equations", "(3, 6) is on both", "Middle: (3, 6); the rest sorted"],
        tw("Sort (1, 5), (0, 4), (6, 0), (2, 4), (3, 3) into a Venn diagram for y = x + 4 and x + y = 6. Which goes in the middle?", "Middle: (1, 5). y = x + 4 only: (0, 4). x + y = 6 only: (6, 0), (2, 4), (3, 3)", ["Test each in both", "(1, 5) is on both", "Middle: (1, 5)"])),
   item("LO2", "Venn 2: sort (0, 1), (1, 5), (0, −2), (1, 2). Can anything go in the middle? Why?", "y = 4x + 1: (0, 1), (1, 5). y = 4x − 2: (0, −2), (1, 2). Middle empty: same gradient, so parallel", ["Sort the four points", "Both gradients are 4", "Parallel: the middle is empty"],
        tw("Sort (0, 3), (1, 5), (0, −1), (2, 3) into a Venn diagram for y = 2x + 3 and y = 2x − 1. Can anything go in the middle?", "y = 2x + 3: (0, 3), (1, 5). y = 2x − 1: (0, −1), (2, 3). No: both have gradient 2, so they're parallel", ["Sort the points", "Both gradients are 2", "Parallel: empty middle"])),
   item("LO2", "Line Q is y = 2x − 4. Where does it cross the y-axis? Where does it cross the x-axis?", "y-axis at (0, −4); x-axis at (2, 0)", ["y-axis: x = 0, so y = −4", "x-axis: y = 0, so 2x = 4", "(0, −4) and (2, 0)"],
        tw("Where does y = 3x − 9 cross each axis?", "y-axis at (0, −9); x-axis at (3, 0)", ["x = 0: y = −9", "y = 0: 3x = 9", "(0, −9) and (3, 0)"]))],
  "silver": [
   item("LO1", "Line P is 3x + 2y = 12. Which of these lie on it? (0, 6), (4, 0), (2, 3), (1, 4), (−2, 9)", "On: (0, 6), (4, 0), (2, 3), (−2, 9). Not on: (1, 4), which gives 11", ["Substitute x and y each time", "(1, 4): 3 + 8 = 11", "The other four are on it"],
        tw("Which of these lie on 2x + 5y = 20? (0, 4), (10, 0), (5, 2), (3, 3), (−5, 6)", "On: (0, 4), (10, 0), (5, 2), (−5, 6). Not on: (3, 3), which gives 21", ["Substitute each point", "(3, 3): 6 + 15 = 21", "The other four are on it"])),
   item("LO2", "Venn 3: sort (2, 3), (0, −1), (3, 5), (0, 7), (1, 5), (4, −1), (3, 2).", "Middle: (2, 3). y = 2x − 1 only: (0, −1), (3, 5). 2x + y = 7 only: (0, 7), (1, 5), (4, −1). Outside: (3, 2)", ["Test each in both equations", "(2, 3) is on both", "All seven sorted"],
        tw("Sort (1, 2), (0, −1), (2, 5), (0, 3), (3, 0), (2, 2) into a Venn diagram for y = 3x − 1 and x + y = 3.", "Middle: (1, 2). y = 3x − 1 only: (0, −1), (2, 5). x + y = 3 only: (0, 3), (3, 0). Outside: (2, 2)", ["Test each in both", "(1, 2) is on both", "All six sorted"])),
   item("LO2", "Write two equations whose Venn middle is empty. Then two whose middle holds exactly (0, 3).", "Empty: same gradient, different c, e.g. y = 3x + 1 and y = 3x − 2. Middle (0, 3): different gradients, both c = 3, e.g. y = 2x + 3 and y = −x + 3", ["Empty: same gradient, different c", "(0, 3): both have c = 3", "Different gradients, so they meet only there"],
        tw("Write two equations whose Venn middle holds exactly (0, −2). Then two whose middle is empty.", "Middle (0, −2): both c = −2, different gradients, e.g. y = x − 2 and y = 4x − 2. Empty: e.g. y = 5x and y = 5x + 1", ["Both c = −2", "Different gradients", "Empty: same gradient, different c"])),
   item("LO2", "Find both intercepts of lines P, Q and R.", "P: (4, 0), (0, 6). Q: (2, 0), (0, −4). R: (4, 0), (0, −4)", ["x-axis: put y = 0", "y-axis: put x = 0", "Six coordinates"],
        tw("Find both intercepts of 2x + y = 8, y = 3x − 6 and x − 2y = 4.", "2x + y = 8: (4, 0), (0, 8). y = 3x − 6: (2, 0), (0, −6). x − 2y = 4: (4, 0), (0, −2)", ["y = 0 for the x-axis", "x = 0 for the y-axis", "Six coordinates"])),
   item("LO1", "Which of these lie on 4x + 3y = 3? (−3, 5), (1.5, −1), (0, 1), (3, −2)", "On: (−3, 5), (1.5, −1), (0, 1). Not on: (3, −2), which gives 6", ["Substitute, taking care with the negatives", "(3, −2): 12 − 6 = 6", "The other three are on it"],
        tw("Which of these lie on 2x + 4y = 6? (−1, 2), (1, 1), (0.5, 1.25), (3, 1)", "On: (−1, 2), (1, 1), (0.5, 1.25). Not on: (3, 1), which gives 10", ["Substitute each point", "(3, 1): 6 + 4 = 10", "The other three are on it"]))],
  "gold": [
   item("LO2", "A three-circle Venn diagram: A is y = x + 2, B is y = −x + 4, C is y = 3. Sort (1, 3), (0, 2), (0, 4), (5, 3), (2, 4), (3, 1), (4, 4). Which regions must stay empty, and why?", "All three: (1, 3). A only: (0, 2), (2, 4). B only: (0, 4), (3, 1). C only: (5, 3). None: (4, 4). Each pair of lines meets only at (1, 3), which is on all three, so the 'exactly two' regions are empty", ["Test each point in all three", "(1, 3) is on all three", "Each pair meets only at (1, 3), so the 'exactly two' regions are empty"],
        tw("A is y = x + 1, B is y = −x + 5, C is x = 2. Sort (2, 3), (0, 1), (5, 0), (2, 0), (1, 2), (3, 3). Which regions must stay empty?", "All three: (2, 3). A only: (0, 1), (1, 2). B only: (5, 0). C only: (2, 0). None: (3, 3). Each pair meets only at (2, 3), so the 'exactly two' regions are empty", ["Test in all three", "(2, 3) is on all three", "The 'exactly two' regions are empty"])),
   item("LO2", "Rearrange 2x + 3y = 12 into y = mx + c. Is it parallel to 4x + 6y = 5? What would their Venn diagram look like?", "y = −⅔x + 4. 4x + 6y = 5 is y = −⅔x + ⅚: same gradient, different intercept, so parallel and the middle is empty", ["y = −⅔x + 4", "4x + 6y = 5 also has gradient −⅔", "Parallel: the middle is empty"],
        tw("Rearrange x + 2y = 8 into y = mx + c. Is it parallel to 3x + 6y = 2? What would their Venn diagram look like?", "y = −½x + 4. 3x + 6y = 2 is y = −½x + ⅓: same gradient, so parallel and the middle is empty", ["y = −½x + 4", "3x + 6y = 2 has gradient −½", "Parallel: empty middle"])),
   item("LO1", "The point (k, 2k) lies on 3x + y = 15. Find k.", "3k + 2k = 15, so k = 3: the point is (3, 6)", ["Substitute x = k, y = 2k", "5k = 15", "k = 3"],
        tw("The point (k, 3k) lies on 2x + y = 20. Find k.", "2k + 3k = 20, so k = 4: the point is (4, 12)", ["Substitute", "5k = 20", "k = 4"])),
   item("LO1", "The line y = mx + 5 passes through (2, −1). Find m.", "−1 = 2m + 5, so m = −3", ["Substitute x = 2, y = −1", "2m = −6", "m = −3"],
        tw("The line y = mx − 2 passes through (3, 10). Find m.", "10 = 3m − 2, so m = 4", ["Substitute x = 3, y = 10", "3m = 12", "m = 4"])),
   item("LO2", "Without drawing, find the point that y = 2x + 1 and x + y = 7 share.", "x + 2x + 1 = 7, so x = 2 and y = 5: (2, 5)", ["Substitute y = 2x + 1 into x + y = 7", "3x + 1 = 7, so x = 2", "(2, 5)"],
        tw("Without drawing, find the point that y = 3x − 1 and x + y = 11 share.", "x + 3x − 1 = 11, so x = 3 and y = 8: (3, 8)", ["Substitute y = 3x − 1", "4x − 1 = 11, so x = 3", "(3, 8)"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Is (−2, 7) on the line y = 3 − 2x? Is (4, 1) on the line 2x + 5y = 11? Show your checks.", "a": "Yes: 3 − 2 × (−2) = 7. No: 8 + 5 = 13, not 11"},
           {"q": "A Venn diagram has circles for y = 3x + 2 and y = 3x − 1. Why is its middle empty? Where does y = 2x − 6 cross the x-axis?", "a": "Same gradient (3), so the lines are parallel and share no points. y = 0: 2x = 6, so (3, 0)"}],
 "exitB": [{"q": "Is (−3, 9) on the line y = 3 − 2x? Is (2, 3) on the line 3x + 4y = 15? Show your checks.", "a": "Yes: 3 − 2 × (−3) = 9. No: 6 + 12 = 18, not 15"},
           {"q": "A Venn diagram has circles for y = −2x + 5 and y = −2x − 1. Why is its middle empty? Where does y = 3x − 12 cross the x-axis?", "a": "Same gradient (−2), so the lines are parallel and share no points. y = 0: 3x = 12, so (4, 0)"}],
 "plenary": {"q": "The Venn diagram for two lines has two points in its middle. What can you say about the lines?",
   "follow": "Link back to L8: one line, one equation. Can you find two equations that look different but are the same line?",
   "graph": V("y = 2x + 1", "2y = 4x + 2", mid=["(0, 1)", "(1, 3)"]),
   "notes": "They are the same line written two ways, so every point belongs in the middle. 2y = 4x + 2 divides by 2 to give y = 2x + 1."},
}
save(Ld, "u4-l12")
