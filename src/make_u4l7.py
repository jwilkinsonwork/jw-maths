# Builds u4-l7.json: Year 8 Unit 4 Lesson 7, Gradient (gradient as the step for each 1 across; gradient from two points and from the equation)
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
def step(ys): s = {b - a for a, b in zip(ys, ys[1:])}; assert len(s) == 1; return s.pop()
assert 2 * 2 - 3 == 1 and max(x for x in range(-9, 9) if 5 - 2 * x > 0) == 2 and 3 * 4 + 1 == 13 and 5 * 5 == 25                             # Do Now
# cycle 1
assert step([1, 4, 7, 10]) == 3 and step([8, 6, 4, 2]) == -2 and grad((0, 1), (1, 3)) == 2 and grad((0, 4), (1, 1)) == -3
assert step([5, 3, 1, -1]) == -2 and abs(-5) > 4 > 2 > 1
assert grad((0, 6), (3, 0)) == -2                                                                                                                 # misconception 1
assert step([2, 5, 8, 11]) == 3 and step([9, 7, 5, 3]) == -2 and step([-5, -1, 3, 7]) == 4 and step([7, 4, 1, -2]) == -3 and grad((0, 3), (1, 8)) == 5 and 4 + 3 == 7
assert 6 - 2 * 3 == 0 and step([1, 7, 13, 19]) / 2 == 3 and 10 - 4 * 3 == -2 and -3 + 5 * 2 == 7 and step([F(2), F(5, 2), F(3), F(7, 2)]) == F(1, 2)
assert grad((0, 2), (1, -1)) == -3                                                                                                                # hinge 1
# cycle 2
assert grad((1, 2), (4, 11)) == 3 and grad((-1, 7), (3, -1)) == -2 and grad((0, 1), (4, 3)) == F(1, 2) and grad((-2, 5), (4, 1)) == F(-2, 3)
assert 4 * 0 - 3 == -3 and 4 * 1 - 3 == 1 and grad((2, 3), (5, 9)) == 2
assert grad((1, 1), (5, 3)) == F(1, 2)                                                                                                            # misconception 2
assert grad((1, 3), (3, 7)) == 2 and grad((0, 8), (2, 2)) == -3 and grad((2, 1), (6, 3)) == F(1, 2) and grad((-2, -3), (2, 9)) == 3 and grad((1, 5), (4, -4)) == -3 and grad((0, 2), (6, 5)) == F(1, 2)
assert grad((-3, 4), (3, 0)) == F(-2, 3) and 2 + 4 * 2 == 10 and (9 - 1) / 2 == 4 and grad((2, 7), (4, 13)) == 3 == grad((4, 13), (6, 19))
assert grad((-1, 3), (3, 1)) == F(-1, 2)                                                                                                          # hinge 2
# problem: the ramp
assert F(50, 600) == F(1, 12) and F(40, 400) == F(1, 10) and F(1, 10) > F(1, 12) and 60 * 12 == 720
# practice
assert step([3, 7, 11, 15]) == 4 and step([10, 7, 4, 1]) == -3 and grad((0, -1), (1, 1)) == 2 and grad((0, 3), (1, 2)) == -1
assert grad((1, 4), (3, 10)) == 3 and grad((0, 5), (2, -3)) == -4 and abs(-6) > 5
assert grad((-2, 1), (2, 13)) == 3 and grad((3, 8), (7, 0)) == -2 and grad((1, 2), (7, 5)) == F(1, 2) and grad((0, 4), (6, 0)) == F(-2, 3)
assert 4 - 2 * 3 == -2 and 2 + 3 * 3 == 11
assert 5 + 2 * 4 == 13 and (13 - 5) / 4 == 2 and 7 - 3 * 3 == -2 and (1 - 7) / 2 == -3
assert grad((2, 5), (6, 7)) == F(1, 2) and grad((-4, 1), (2, -3)) == F(-2, 3) and F(3, 4) > F(2, 3)
# exit
assert step([4, 1, -2, -5]) == -3 and grad((-1, 2), (3, 14)) == 3 and grad((2, 9), (5, 3)) == -2

G6 = (-6, 6, 1)
def nf(v): return int(v) if float(v).is_integer() else v
def pt(x, y, lab=True, color="accent2"): x, y = nf(x), nf(y); return P(x, y, label=(f"({x}, {y})".replace("-", "−") if lab else None), color=color, left=x > 2)
def LINE(k, c, xs=(), labels=True): return cg(G6, G6, pts=[pt(x, k * x + c, labels) for x in xs], lines=[LN4(m=k, c=c)])
def TRI(x1, y1, x2, y2, run=None, rise=None):
    d = {"x1": x1, "y1": y1, "x2": x2, "y2": y2, "color": "accent1"}
    d["runL"] = run if run is not None else f"+{x2 - x1}"; d["riseL"] = rise if rise is not None else (f"+{y2 - y1}" if y2 >= y1 else f"−{y1 - y2}")
    return d
def LINET(k, c, tris, xs=(), labels=True): g = LINE(k, c, xs, labels); g["tris"] = tris; return g

Ld = {
 "id": "U4-L7", "unit": "Year 8 · Linear graphs", "title": "Gradient",
 "objectives": [
  {"n": "1", "short": "Gradient", "head": "Gradient: the change for each 1 across",
   "text": "I can describe how y changes at a constant rate as x increases, and find the gradient of a line from a table or a graph.",
   "pos": "Understand in a linear relationship, as one variable increases the other increases/decreases at a constant rate; be able to identify the gradient of a graph by looking at its coordinates", "cycle": "Part 1"},
  {"n": "2", "short": "Two points and the equation", "head": "Gradient from two points and from the equation",
   "text": "I can find the gradient from any two points on a line, and see that it is the coefficient of x in the equation.",
   "pos": "Be able to identify the gradient of a graph by looking at its coordinates; experience connecting the coefficient of x to the gradient", "cycle": "Part 2"}],
 "timing": TIMING("gradient: the change for each 1 across", "gradient from two points and from the equation"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "The step in y", "remind": "For a straight line, y changes by the same amount each time x goes up 1.", "eg": "1, 4, 7, 10: +3 each time"},
  {"title": "Negative numbers", "remind": "Going from 6 down to 0 is a change of −6.", "eg": "0 − 6 = −6"},
  {"title": "Dividing and fractions", "remind": "A division that doesn't come out exactly can be a fraction.", "eg": "2 ÷ 4 = ½"}],
 "explore": {"title": "the gradient finder",
  "intro": "A guided investigation, then free play. Find the gradient of a line from two points on it, or choose the line with a given gradient, then see why.",
  "prompts": ["How can you tell from a line whether its gradient is positive or negative?", "Does it matter which two points on the line you use?", "What is the gradient of y = 3x + 2? How could you check?", "What would a line with gradient 0 look like?"]},
 "keywords": [KW["gradient"], KW["steepness"], KW["positive gradient"], KW["negative gradient"], KW["coefficient"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L6 Linear graphs", "q": "(0, −3), (1, −1) and (2, 1) are on a straight line. Find y when x = 3.", "a": "3"},
  {"tag": "LAST WEEK · Y8 U3 L8 Manipulating inequalities and equations", "q": "What is the largest integer that satisfies 5 − 2x > 0?", "a": "2, because x < 2.5"},
  {"tag": "LAST MONTH · Y8 U2 L2 Equations and identities", "q": "Work out 3a + 1 when a = 4.", "a": "13"},
  {"tag": "LAST YEAR · Y7 U10 L2 Line segments", "q": "A line segment goes from (2, 1) to (7, 1). How long is it?", "a": "5 units"}],
 "cycles": [
  {"short": "Gradient", "title": "Gradient: the change for each 1 across", "los": "Objective 1", "sectionAnim": "step",
   "concept": {"title": "How steep is a line?",
    "points": ["The gradient of a straight line is the change in y for each 1 across: the constant step from last lesson.",
               "A line going up from left to right has a positive gradient. A line going down has a negative gradient.",
               "The bigger the gradient (ignoring the sign), the steeper the line: gradient 5 is steeper than gradient 2."],
    "key": "Gradient: the change in y for each 1 across",
    "graph": LINET(2, -1, [TRI(0, -1, 1, 1), TRI(1, 1, 2, 3)], xs=(0, 1, 2), labels=False),
    "notes": "As x increases, y increases at a constant rate: 2 for every 1 across."},
   "pairs": [
    {"change": "a table.",
     "method": {"title": "Gradient from a table", "steps": [["Check that x goes up by 1.", "0, 1, 2, 3"], ["Find the step in y.", "1, 4, 7, 10: +3"], ["The step is the gradient.", "gradient 3"]]},
     "ido": {"q": "x = 0, 1, 2 and 3 gives y = 1, 4, 7 and 10. Find the gradient.", "steps": ["x goes up by 1 each time", "y goes up 3 each time", "Gradient 3"]},
     "wedo": {"q": "x = 0, 1, 2 and 3 gives y = 8, 6, 4 and 2. Find the gradient.", "steps": ["x goes up by 1 each time", "y goes down 2 each time", "Gradient −2"]}},
    {"change": "a graph.",
     "method": {"title": "Gradient from a graph", "steps": [["Choose a point on the line.", "(0, 1)"], ["Go 1 across, then up or down to the line.", "up 2"], ["That change is the gradient.", "gradient 2"]]},
     "ido": {"q": "Find the gradient of the line.", "steps": ["Start at (0, 1)", "1 across, then up 2 to the line", "Gradient 2"], "graph": LINET(2, 1, [TRI(0, 1, 1, 3)], xs=(0, 1))},
     "wedo": {"q": "Find the gradient of the line.", "steps": ["Start at (0, 4)", "1 across, then down 3 to the line", "Gradient −3"], "graph": LINE(-3, 4, xs=(0, 1))}},
    {"change": "steepness.",
     "method": {"title": "Compare gradients", "steps": [["Find each gradient.", "2 and 5"], ["Ignore the signs: the bigger number is steeper.", "5 is steeper"], ["The sign gives the direction.", "both positive: both go up"]]},
     "ido": {"q": "Which line is steeper: one with gradient 2 or one with gradient 5?", "steps": ["Compare 2 and 5", "5 is bigger", "Gradient 5 is steeper"], "graph": cg(G6, G6, lines=[LN4(m=2, c=0, label="gradient 2", lx=2.6, ly=4.2), LN4(m=5, c=0, color="accent1", label="gradient 5", lx=-4.8, ly=4.6)])},
     "wedo": {"q": "Which line is steeper: one with gradient −4 or one with gradient 3?", "steps": ["Ignore the signs: 4 and 3", "4 is bigger", "Gradient −4 is steeper, going down"]}}],
   "cloze": {"text": "The gradient is the change in {y} for each 1 across. A line going down from left to right has a {negative} gradient. Gradient 4 is {steeper} than gradient 2.",
             "extra": ["x", "positive", "flatter"]},
   "mcqs": [
    {"q": "x = 0, 1, 2 and 3 gives y = 5, 3, 1 and −1. What is the gradient?", "opts": ["−2", "2", "5", "−1"], "ans": "A",
     "why": ["✓ y goes down 2 for each 1 across", "y goes down, so the gradient is negative", "5 is the first y-value, not the step", "−1 is the last y-value, not the step"], "notes": ""},
    {"q": "Which gradient makes the steepest line?", "opts": ["−5", "4", "1", "−2"], "ans": "A",
     "why": ["✓ ignoring the sign, 5 is the biggest: down 5 for each 1 across", "4 is less steep than 5", "1 is quite flat", "2 is less steep than 5"], "notes": ""}],
   "miscons": [
    {"who": "Zara", "task": "Find the gradient of the line through (0, 6) and (3, 0).",
     "lines": ["The change in x is 3", "The change in y is 6", "Gradient = 6 ÷ 3 = 2"], "wrong": 1,
     "why": "y goes from 6 down to 0: the change in y is −6. The line goes down, so the gradient is negative.",
     "fix": ["The change in x is +3", "The change in y is −6", "Gradient = −6 ÷ 3 = −2"], "notes": "Sketch it: a line going down needs a negative gradient."}],
   "activity": {"title": "Gradient", "mins": 7,
    "tiers": {"green": [
       {"q": "x = 0, 1, 2 and 3 gives y = 2, 5, 8 and 11. Find the gradient.", "a": "3"},
       {"q": "x = 0, 1, 2 and 3 gives y = 9, 7, 5 and 3. Find the gradient.", "a": "−2"},
       {"q": "Find the gradient of the line.", "a": "2"},
       {"q": "Gradient −4: up or down from left to right?", "a": "Down"},
       {"q": "Which is steeper: gradient 3 or gradient 6?", "a": "Gradient 6"}],
     "yellow": [
       {"q": "x = 1, 2, 3 and 4 gives y = −5, −1, 3 and 7. Find the gradient.", "a": "4"},
       {"q": "x = −2, −1, 0 and 1 gives y = 7, 4, 1 and −2. Find the gradient.", "a": "−3"},
       {"q": "A line goes through (0, 3) and (1, 8). Find its gradient.", "a": "5"},
       {"q": "Which is steeper: gradient −5 or gradient 4?", "a": "Gradient −5"},
       {"q": "A line has gradient 3 and goes through (2, 4). Find y when x = 3.", "a": "7"}],
     "red": [
       {"q": "A line has gradient −2 and goes through (1, 6). Find y when x = 4.", "a": "0"},
       {"q": "x = 0, 2, 4 and 6 gives y = 1, 7, 13 and 19. Find the gradient.", "a": "3"},
       {"q": "A line has gradient 4 and goes through (3, 10). Find y when x = 0.", "a": "−2"},
       {"q": "A line has gradient 5 and goes through (0, −3). Does it go through (2, 7)?", "a": "Yes: −3 + 2 × 5 = 7"},
       {"q": "x = 0, 1, 2 and 3 gives y = 2, 2.5, 3 and 3.5. Find the gradient.", "a": "½"}]},
    "graph": {"tier": "green", **cg((-2, 4, 1), (-4, 4, 1), pts=[pt(0, -3), pt(2, 1)], lines=[LN4(m=2, c=-3)])}},
   "hinge": {"q": "A line goes through (0, 2), (1, −1) and (2, −4). What is its gradient?", "opts": ["−3", "3", "2", "−1"], "ans": "A", "fs": "30",
    "why": ["✓ down 3 for each 1 across", "It goes down, so the gradient is negative", "2 is the y-value at x = 0, not the step", "−1 is a y-value, not the step"], "notes": ""}},
  {"short": "Two points and the equation", "title": "Gradient from two points and from the equation", "los": "Objective 2", "sectionAnim": "divide",
   "concept": {"title": "Change in y ÷ change in x",
    "points": ["When x doesn't go up by 1, divide: gradient = change in y ÷ change in x.",
               "(1, 2) and (4, 11): y goes up 9 while x goes up 3, so the gradient is 9 ÷ 3 = 3.",
               "In y = 3x − 1, the coefficient of x is 3: the same as the gradient."],
    "key": "Gradient = change in y ÷ change in x",
    "graph": LINET(3, -1, [TRI(1, 2, 4, 11)], xs=(1, 4)),
    "notes": "The line through (1, 2) and (4, 11) is y = 3x − 1. Any two points on it give the same gradient."},
   "pairs": [
    {"change": "two points.",
     "method": {"title": "Gradient from two points", "steps": [["Find the change in x.", "1 to 4: +3"], ["Find the change in y.", "2 to 11: +9"], ["Divide the change in y by the change in x.", "9 ÷ 3 = 3"]]},
     "ido": {"q": "Find the gradient of the line through (1, 2) and (4, 11).", "steps": ["Change in x: +3", "Change in y: +9", "9 ÷ 3 = 3"], "graph": LINET(3, -1, [TRI(1, 2, 4, 11)], xs=(1, 4))},
     "wedo": {"q": "Find the gradient of the line through (−1, 7) and (3, −1).", "steps": ["Change in x: +4", "Change in y: −8", "−8 ÷ 4 = −2"]}},
    {"change": "a fraction.",
     "method": {"title": "When it doesn't divide exactly", "steps": [["Find the change in x.", "0 to 4: +4"], ["Find the change in y.", "1 to 3: +2"], ["Divide and simplify.", "2 ÷ 4 = ½"]]},
     "ido": {"q": "Find the gradient of the line through (0, 1) and (4, 3).", "steps": ["Change in x: +4", "Change in y: +2", "2 ÷ 4 = ½"], "graph": LINET(0.5, 1, [TRI(0, 1, 4, 3)], xs=(0, 4))},
     "wedo": {"q": "Find the gradient of the line through (−2, 5) and (4, 1).", "steps": ["Change in x: +6", "Change in y: −4", "−4 ÷ 6 = −⅔"]}},
    {"change": "the equation.",
     "method": {"title": "Gradient from the equation", "steps": [["Write the equation as y = …", "y = 4x − 3"], ["Find the coefficient of x.", "4"], ["That is the gradient.", "gradient 4"]]},
     "ido": {"q": "What is the gradient of y = 4x − 3? Check it with x = 0 and x = 1.", "steps": ["The coefficient of x is 4", "x = 0: −3, and x = 1: 1", "Up 4 for 1 across: gradient 4 ✓"]},
     "wedo": {"q": "What is the gradient of y = 5 − 2x?", "steps": ["The x term is −2x", "The coefficient of x is −2", "Gradient −2"]}}],
   "cloze": {"text": "Gradient = change in {y} ÷ change in x. The line through (0, 0) and (2, 6) has gradient {3}. In y = 5x + 2, the gradient is {5}.",
             "extra": ["x", "6", "2"]},
   "mcqs": [
    {"q": "What is the gradient of the line through (2, 3) and (5, 9)?", "opts": ["2", "6", "3", "½"], "ans": "A",
     "why": ["✓ 6 ÷ 3 = 2", "6 is the change in y: divide it by the change in x", "3 is the change in x", "That is 3 ÷ 6: the change in y goes first"], "notes": ""},
    {"q": "What is the gradient of y = 7 − 3x?", "opts": ["−3", "7", "3", "−7"], "ans": "A",
     "why": ["✓ the coefficient of x, with its sign", "7 is the number on its own, not the coefficient of x", "The x term is −3x, so the gradient is negative", "−7 isn't in the equation"], "notes": ""}],
   "miscons": [
    {"who": "Ben", "task": "Find the gradient of the line through (1, 1) and (5, 3).",
     "lines": ["The change in x is 4", "The change in y is 2", "Gradient = 4 ÷ 2 = 2"], "wrong": 2,
     "why": "The gradient is the change in y divided by the change in x: 2 ÷ 4, not 4 ÷ 2.",
     "fix": ["The change in x is 4", "The change in y is 2", "Gradient = 2 ÷ 4 = ½"], "notes": "Check: the line rises 2 over 4 across, so it is quite flat. A gradient of 2 would be steep."}],
   "activity": {"title": "Two points and the equation", "mins": 7,
    "tiers": {"green": [
       {"q": "Find the gradient of the line through (1, 3) and (3, 7).", "a": "2"},
       {"q": "Find the gradient of the line through (0, 8) and (2, 2).", "a": "−3"},
       {"q": "What is the gradient of y = 5x + 1?", "a": "5"},
       {"q": "What is the gradient of y = −2x + 3?", "a": "−2"},
       {"q": "Find the gradient of the line through (2, 1) and (6, 3).", "a": "½"}],
     "yellow": [
       {"q": "Find the gradient of the line through (−2, −3) and (2, 9).", "a": "3"},
       {"q": "Find the gradient of the line through (1, 5) and (4, −4).", "a": "−3"},
       {"q": "What is the gradient of y = 4 − 3x?", "a": "−3"},
       {"q": "Find the gradient of the line through (0, 2) and (6, 5).", "a": "½"},
       {"q": "Which line is steeper: y = 2x + 7 or y = −5x + 1?", "a": "y = −5x + 1"}],
     "red": [
       {"q": "Find the gradient of the line through (−3, 4) and (3, 0). Give it as a fraction.", "a": "−⅔"},
       {"q": "The line through (1, 2) and (3, k) has gradient 4. Find k.", "a": "10"},
       {"q": "The line through (0, 1) and (a, 9) has gradient 2. Find a.", "a": "4"},
       {"q": "Write the equation of the line with gradient 3 that goes through (0, −2).", "a": "y = 3x − 2"},
       {"q": "Do (2, 7), (4, 13) and (6, 19) lie on one line with gradient 3?", "a": "Yes: 6 ÷ 2 = 3 both times"}]}},
   "problem": {"title": "The ramp",
    "context": "A wheelchair ramp can have a gradient of at most 1/12. Ramp A rises 50 cm over 600 cm across. Ramp B rises 40 cm over 400 cm across.",
    "question": "(a) Find the gradient of ramp A, as a fraction. (b) Find the gradient of ramp B, as a fraction. (c) Which ramps are allowed? (d) A new ramp must rise 60 cm. At least how far across must it go?",
    "think": ["Gradient = rise ÷ distance across.", "Compare each gradient with 1/12.", "60 cm up for every 12 times as far across."],
    "graph": cg((0, 700, 100), (0, 70, 10)),
    "answer": ["(a) Ramp A: 50 ÷ 600 = 1/12.", "(b) Ramp B: 40 ÷ 400 = 1/10.", "(c) Only ramp A is allowed: 1/10 is steeper than 1/12.", "(d) At least 60 × 12 = 720 cm across."],
    "notes": "A gradient as a fraction: 1/10 is bigger than 1/12, so ramp B is steeper."},
   "hinge": {"q": "What is the gradient of the line through (−1, 3) and (3, 1)?", "opts": ["−½", "−2", "½", "2"], "ans": "A", "fs": "30",
    "why": ["✓ the change in y is −2 and the change in x is 4: −2 ÷ 4 = −½", "That is 4 ÷ (−2): x and y the wrong way round", "y goes down, so the gradient is negative", "Wrong way round, and the sign is wrong too"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "x = 0, 1, 2 and 3 gives y = 3, 7, 11 and 15. Find the gradient.", "4", ["x goes up 1", "y goes up 4", "Gradient 4"],
        tw("x = 0, 1, 2 and 3 gives y = 10, 7, 4 and 1. Find the gradient.", "−3", ["x goes up 1", "y goes down 3", "Gradient −3"])),
   item("LO1", "A line goes down from left to right. Is its gradient positive or negative?", "Negative", ["Down from left to right", "y decreases as x increases", "Negative"],
        tw("A line goes up from left to right. Is its gradient positive or negative?", "Positive", ["Up from left to right", "y increases as x increases", "Positive"])),
   item("LO1", "Find the gradient of the line.", "2", ["Start at (0, −1)", "1 across, up 2", "Gradient 2"],
        tw("Find the gradient of the line.", "−1", ["Start at (0, 3)", "1 across, down 1", "Gradient −1"], graph=LINE(-1, 3, xs=(0, 1))),
        graph=LINE(2, -1, xs=(0, 1))),
   item("LO2", "Find the gradient of the line through (1, 4) and (3, 10).", "3", ["Change in x: 2", "Change in y: 6", "6 ÷ 2 = 3"],
        tw("Find the gradient of the line through (0, 5) and (2, −3).", "−4", ["Change in x: 2", "Change in y: −8", "−8 ÷ 2 = −4"])),
   item("LO2", "What is the gradient of y = 6x − 2?", "6", ["y = 6x − 2", "Coefficient of x: 6", "Gradient 6"],
        tw("What is the gradient of y = −x + 4?", "−1", ["The x term is −x", "Coefficient −1", "Gradient −1"]))],
  "silver": [
   item("LO2", "Find the gradient of the line through (−2, 1) and (2, 13).", "3", ["Change in x: 4", "Change in y: 12", "12 ÷ 4 = 3"],
        tw("Find the gradient of the line through (3, 8) and (7, 0).", "−2", ["Change in x: 4", "Change in y: −8", "−8 ÷ 4 = −2"])),
   item("LO2", "Find the gradient of the line through (1, 2) and (7, 5).", "½", ["Change in x: 6", "Change in y: 3", "3 ÷ 6 = ½"],
        tw("Find the gradient of the line through (0, 4) and (6, 0).", "−⅔", ["Change in x: 6", "Change in y: −4", "−4 ÷ 6 = −⅔"])),
   item("LO1", "A line has gradient −2 and goes through (3, 4). Find y when x = 6.", "−2", ["3 more across", "3 × −2 = −6", "4 − 6 = −2"],
        tw("A line has gradient 3 and goes through (−1, 2). Find y when x = 2.", "11", ["3 more across", "3 × 3 = 9", "2 + 9 = 11"])),
   item("LO1", "Which is the steepest: gradient −6, gradient 5 or gradient ½? Which goes down?", "−6 is the steepest, and it goes down", ["Ignore signs: 6, 5, ½", "6 is the biggest", "Negative: down"],
        tw("Which is the least steep: gradient 4, gradient −3 or gradient −⅓?", "−⅓", ["Ignore signs: 4, 3, ⅓", "⅓ is the smallest", "−⅓"])),
   item("LO2", "What is the gradient of y = 9 − 4x? Explain.", "−4: the coefficient of x is −4", ["The x term is −4x", "Coefficient −4", "Gradient −4"],
        tw("What is the gradient of y = ½x + 3? Explain.", "½: the coefficient of x is ½", ["The x term is ½x", "Coefficient ½", "Gradient ½"]))],
  "gold": [
   item("LO2", "The line through (1, 5) and (5, k) has gradient 2. Find k.", "13", ["Change in x: 4", "Change in y: 2 × 4 = 8", "k = 13"],
        tw("The line through (3, 7) and (a, −2) has gradient −3. Find a.", "6", ["Change in y: −9", "Change in x: −9 ÷ −3 = 3", "a = 6"])),
   item("LO2", "Explain why any two points on a straight line give the same gradient.", "y changes by the same amount for each 1 across, so change in y ÷ change in x is always the same", ["A constant step", "Twice as far across: twice as far up", "Same ratio"],
        tw("Explain why (0, 0), (2, 4) and (3, 7) can't all be on one straight line.", "(0, 0) to (2, 4) has gradient 2, but (2, 4) to (3, 7) has gradient 3", ["0 to 2: gradient 2", "2 to 3: gradient 3", "Different: not one line"])),
   item("LO2", "Write the equation of the line through (0, 1) and (3, 7).", "y = 2x + 1", ["Gradient 6 ÷ 3 = 2", "Through (0, 1)", "y = 2x + 1"],
        tw("Write the equation of the line through (0, 6) and (2, 0).", "y = −3x + 6", ["Gradient −6 ÷ 2 = −3", "Through (0, 6)", "y = 6 − 3x"])),
   item("LO1", "A tank holds 50 litres and drains at a constant rate: 38 litres are left after 3 minutes. Find the gradient of the graph of litres against minutes, and say what it means.", "−4: it loses 4 litres each minute", ["Change: 38 − 50 = −12", "Over 3 minutes", "−12 ÷ 3 = −4"],
        tw("A plant is 12 cm tall and grows at a constant rate: it is 20 cm tall after 4 weeks. Find the gradient of the graph of height against weeks, and say what it means.", "2: it grows 2 cm each week", ["Change: 8", "Over 4 weeks", "8 ÷ 4 = 2"])),
   item("LO2", "Which is steeper: the line through (2, 5) and (6, 7), or the line through (−4, 1) and (2, −3)?", "The second: gradient −⅔ is steeper than ½", ["First: 2 ÷ 4 = ½", "Second: −4 ÷ 6 = −⅔", "⅔ > ½"],
        tw("Which is steeper: y = ¾x + 1 or the line through (0, 0) and (3, 2)?", "y = ¾x + 1: ¾ is more than ⅔", ["First: ¾", "Second: ⅔", "¾ > ⅔"]))]},
 "exitWritten": True,
 "exitA": [{"q": "x = 0, 1, 2 and 3 gives y = 4, 1, −2 and −5. Find the gradient.", "a": "−3"},
           {"q": "Find the gradient of the line through (−1, 2) and (3, 14).", "a": "3: 12 ÷ 4"}],
 "exitB": [{"q": "What is the gradient of y = 8 − 5x?", "a": "−5"},
           {"q": "Find the gradient of the line through (2, 9) and (5, 3).", "a": "−2: −6 ÷ 3"}],
 "plenary": {"q": "What does the gradient of a line tell you, and how do you find it from two points or from the equation?",
   "follow": "Next lesson: the equation of a line, and using it to find the gradient and check points.",
   "graph": LINET(3, -1, [TRI(1, 2, 4, 11)], xs=(1, 4)),
   "notes": "Change in y ÷ change in x; the coefficient of x."},
}
save(Ld, "u4-l7")
