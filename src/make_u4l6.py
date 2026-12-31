# Builds u4-l6.json: Year 8 Unit 4 Lesson 6, Linear graphs (linear or not; patterns in the coordinates of linear graphs)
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
def steps(ys): return [b - a for a, b in zip(ys, ys[1:])]
def linear(ys): return len(set(steps(ys))) == 1
def meet(f, g, lo=-10, hi=10): return [(x, f(x)) for x in range(lo, hi + 1) if f(x) == g(x)]
sq = lambda c: (lambda x: x * x + c)
assert 2 * -1 - 3 == -5 and max(x for x in range(-9, 20) if 3 * x + 2 < 14) == 3 and 19 + 4 == 23 and 7 - 2 == 5                       # Do Now
# cycle 1
assert [sq(-1)(x) for x in range(-2, 3)] == [3, 0, -1, 0, 3] and linear([1, 3, 5, 7]) and not linear([0, 1, 4, 9])
assert [2 * x for x in range(4)] == [0, 2, 4, 6] and [x * x for x in range(4)] == [0, 1, 4, 9] and meet(lambda x: 2 * x, sq(0)) == [(0, 0), (2, 4)]
assert [x + 2 for x in range(-1, 4)] == [1, 2, 3, 4, 5] and [x * x for x in range(-1, 4)] == [1, 0, 1, 4, 9] and meet(lambda x: x + 2, sq(0)) == [(-1, 1), (2, 4)]
assert linear([2, 5, 8]) and not linear([1, 2, 4]) and not linear([0, 1, 4]) and not linear([5, 3, 2]) and [x * x for x in (-1, 0, 1, 2)] == [1, 0, 1, 4]
assert not linear([1, 2, 4, 8])                                                                                                            # misconception
assert linear([3, 4, 5, 6]) and not linear([0, 1, 4, 9]) and 3 * 3 == 9
assert [sq(-2)(x) for x in (-2, 0, 2)] == [2, -2, 2] and linear([5, 3, 1, -1]) and meet(lambda x: x, sq(0)) == [(0, 0), (1, 1)] and not linear([12, 6, 4, 3])
assert (-3) ** 2 + -3 == 6 and meet(lambda x: x + 2, sq(0)) == [(-1, 1), (2, 4)] and linear([1, 3, 5]) and [x for x in range(-9, 10) if x * x - 4 == 0] == [-2, 2] and 5 - 3 == 2
# cycle 2
assert steps([-1, 2, 5, 8]) == [3, 3, 3] and [3 * x - 1 for x in range(4)] == [-1, 2, 5, 8] and steps([2, 3, 5, 8]) == [1, 2, 3]
assert [4 + 3 * (x - 1) for x in (0, 5)] == [1, 16] and [9 - 2 * (x - 2) for x in (0, 6)] == [13, 1]
assert 1 + 3 * 1 == 4 and 10 - 2 * 1 == 8 and (7 - 1) / 2 == 3 and (4 - 10) / 3 == -2
assert linear([2, 5, 8]) and 8 + 3 == 11 and linear([6, 10, 14]) and 14 + 2 * 4 == 22 and 6 * 5 == 30 and 14 + 10 == 24
assert 9 - 2 * 3 == 3                                                                                                                       # misconception
assert steps([4, 6, 8, 10]) == [2, 2, 2] and not linear([1, 2, 4, 7]) and 11 + 3 == 14 and 6 - 2 == 4 and linear([-3, -1, 1, 3])
assert 4 - 3 == 1 and 5 - 2 * 2 == 1 and 1 + 3 == 4 and not linear([3, 6, 11, 18]) and 9 + 6 * 4 == 33
assert 10 - 2 == 8 and 3 - 2 * (12 - 3) // 3 == -3 and 7 - 4 == 3 and -2 + 5 * 7 == 33 and 8 + 6 == 14
assert 7 - 4 == 3                                                                                                                           # hinge 2
# problem: the candle
assert linear([24, 21, 18, 15]) and 24 - 3 * 5 == 9 and 24 // 3 == 8
# practice
assert [x * x for x in range(4)] == [0, 1, 4, 9] and [x * x + 1 for x in (-1, 0, 1, 2)] == [2, 1, 2, 5] and steps([5, 7, 9, 11]) == [2, 2, 2] and steps([1, 4, 9, 16]) == [3, 5, 7]
assert [3 + 2 * (x - 1) for x in (4, 5)] == [9, 11] and [8 - 2 * x for x in (3, 4)] == [2, 0] and steps([2, 4, 8, 16]) == [2, 4, 8] and linear([7, 4, 1, -2])
assert [5 + 3 * (x - 2) for x in (0, 10)] == [-1, 29] and [9 - 4 * (x - 1) for x in (0, 6)] == [13, -11]
assert [x * x - 4 for x in (-3, -1, 0, 1, 3)] == [5, -3, -4, -3, 5] and [10 - x * x for x in (-3, -1, 0, 1, 3)] == [1, 9, 10, 9, 1]
assert [3 + 4 * x for x in (1, 3)] == [7, 15] and [20 - 2 * x for x in (1, 4)] == [18, 12] and meet(lambda x: 2 * x, sq(0)) == [(0, 0), (2, 4)] and meet(lambda x: 3 * x, sq(0)) == [(0, 0), (3, 9)]
assert [4 + 3 * x for x in range(5)] == [4, 7, 10, 13, 16] and [9 - 2 * x for x in range(5)] == [9, 7, 5, 3, 1]
assert 10 - 3 * 3 == 1 and 1 + 3 * 2 == 7 and steps([0, 1, 4, 9]) == [1, 3, 5] and steps([12, 6, 4, 3]) == [-6, -2, -1]
assert all(3 * x + 1 == y for x, y in [(1, 4), (4, 13)]) and all(2 * x - 3 == y for x, y in [(2, 1), (5, 7)])
assert meet(lambda x: x, sq(-2)) == [(-1, -1), (2, 2)] and meet(lambda x: 2 * x, sq(-3)) == [(-1, -2), (3, 6)] and 4 * 1 + 1 == 5 and 3 * 2 - 4 == 2
# exit
assert steps([4, 6, 9, 13]) == [2, 3, 4] and [5 + 4 * (x - 1) for x in (0, 6)] == [1, 25] and [x * x + 2 for x in range(4)] == [2, 3, 6, 11] and 10 + 2 * 2 == 14

G6 = (-6, 6, 1)
def CURVE(f, x0, x1, n=60, color="accent1"):
    xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]
    return [{"x1": round(a, 3), "y1": round(f(a), 3), "x2": round(b, 3), "y2": round(f(b), 3), "color": color, "width": 2.6} for a, b in zip(xs, xs[1:])]
def DOTS(pts, color="accent2", labels=True): return [P(x, y, label=(f"({x}, {y})".replace("-", "−") if labels else None), color=color, left=x > 2) for x, y in pts]
def LINEP(k, c, xs=(), labels=True): return cg(G6, G6, pts=DOTS([(x, k * x + c) for x in xs], labels=labels), lines=[LN4(m=k, c=c)])
def SQP(c, xs=(), labels=True, lo=-3.5, hi=3.5): return cg(G6, G6, pts=DOTS([(x, x * x + c) for x in xs], labels=labels), segs=CURVE(lambda x: x * x + c, lo, hi))
def PTSG(pts, labels=True): return cg(G6, G6, pts=DOTS(pts, labels=labels))
def STEPG(k, c, xs):
    """a line with its points and a +1 / +k step drawn between each pair"""
    g = LINEP(k, c, xs, labels=False); g["tris"] = [{"x1": a, "y1": k * a + c, "x2": a + 1, "y2": k * (a + 1) + c, "color": "accent1", "runL": "+1", "riseL": f"{'+' if k > 0 else '−'}{abs(k)}"} for a in xs[:-1]]
    return g

Ld = {
 "id": "U4-L6", "unit": "Year 8 · Linear graphs", "title": "Linear graphs",
 "objectives": [
  {"n": "1", "short": "Linear or not?", "head": "Linear and non-linear graphs",
   "text": "I can tell from a graph or its points whether a relationship is linear, and compare a linear graph with a non-linear one.",
   "pos": "Be able to identify a linear relationship from a graphical representation; experience comparing linear and non-linear graphs", "cycle": "Part 1"},
  {"n": "2", "short": "Patterns in coordinates", "head": "Patterns in the coordinates of a linear graph",
   "text": "I can spot the constant step in the coordinates of a linear graph and use it to predict more points.",
   "pos": "Experience spotting patterns in coordinates of linear graphs; understand a linear relationship can be recognised from a constant rate of change in the coordinates", "cycle": "Part 2"}],
 "timing": TIMING("linear and non-linear graphs", "patterns in coordinates"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers and sharp pencils. Exit ticket B slips.",
 "prereq": [
  {"title": "Tables of values", "remind": "Choose x, use the rule to work out y.", "eg": "y = 2x + 1: x = 3 gives 7"},
  {"title": "Squaring", "remind": "x² means x × x. A negative number squared is positive.", "eg": "(−3)² = 9"},
  {"title": "Differences", "remind": "The step from one number to the next.", "eg": "2, 5, 8: +3, +3"}],
 "explore": {"title": "linear or not?",
  "intro": "A guided investigation, then free play. Decide whether plotted points are linear, or click where the next point of a linear graph goes, then see why.",
  "prompts": ["What do you notice about the steps in y when the points make a straight line?", "Can a graph go up every time and still not be linear?", "How can you find the next point without the rule?", "Where does y = x² meet a straight line?"]},
 "keywords": [KW["non-linear"], KW["curve"], KW["difference"], KW["constant"], KW["predict"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L5 Relating ordinates", "q": "y is double x, subtract 3. Find y when x = −1.", "a": "−5"},
  {"tag": "LAST WEEK · Y8 U3 L6 Forming and solving inequalities", "q": "What is the largest integer that satisfies 3x + 2 < 14?", "a": "3, because x < 4"},
  {"tag": "LAST MONTH · Y8 U1 L3 Generalising linear sequences", "q": "Find the next term of 7, 11, 15, 19, …", "a": "23"},
  {"tag": "LAST YEAR · Y7 U10 L2 Line segments", "q": "A line segment goes from (1, 2) to (1, 7). How long is it?", "a": "5 units"}],
 "cycles": [
  {"short": "Linear or not?", "title": "Linear and non-linear graphs", "los": "Objective 1", "sectionAnim": "judge",
   "concept": {"title": "Straight or curved",
    "points": ["A relationship is linear when its graph is a straight line, like y = 2x − 1 or x + y = 5.",
               "A non-linear relationship makes a curve. y = x² means y is x × x. It gives (0, 0), (1, 1), (2, 4) and (3, 9), which curve upwards.",
               "To decide from a graph, look at the points: if one ruled line goes through all of them, it is linear."],
    "key": "Straight line: linear. Curve: non-linear.",
    "graph": cg(G6, G6, lines=[LN4(m=2, c=-1)], segs=CURVE(lambda x: x * x - 2, -2.9, 2.9), pts=DOTS([(x, x * x - 2) for x in range(-2, 3)], labels=False)),
    "notes": "The straight line is y = 2x − 1; the curve is y = x² − 2. Ask where they cross."},
   "pairs": [
    {"change": "a graph.",
     "method": {"title": "Linear or non-linear from a graph", "steps": [["Look at the shape.", "straight or curved?"], ["Straight line: linear.", "y = 3x − 2"], ["Curve: non-linear.", "y = x²"]]},
     "ido": {"q": "Is the graph linear or non-linear?", "steps": ["It bends", "It is a curve, not a straight line", "Non-linear"], "graph": SQP(-1, range(-2, 3), labels=False)},
     "wedo": {"q": "Is the graph linear or non-linear?", "steps": ["It doesn't bend", "It is a straight line going down", "Linear"], "graph": LINEP(-1, 2, (-1, 0, 1, 2), labels=False)}},
    {"change": "plotted points.",
     "method": {"title": "Do the points lie on a straight line?", "steps": [["Plot the points.", "(0, 1), (1, 3), (2, 5), (3, 7)"], ["Lay a ruler along them.", "do they all touch it?"], ["All on one line: linear.", "linear"]]},
     "ido": {"q": "Are (0, 1), (1, 3), (2, 5) and (3, 7) linear or non-linear?", "steps": ["Plot the four points", "A ruler goes through all of them", "Linear"], "graph": PTSG([(0, 1), (1, 3), (2, 5), (3, 7)], labels=False)},
     "wedo": {"q": "Are (−2, 4), (−1, 1), (0, 0), (1, 1) and (2, 4) linear or non-linear?", "steps": ["Plot the five points", "They go down, then up: no ruler fits them all", "Non-linear: a curve"], "graph": PTSG([(-2, 4), (-1, 1), (0, 0), (1, 1), (2, 4)], labels=False)}},
    {"change": "comparing graphs.",
     "method": {"title": "Compare a linear and a non-linear graph", "steps": [["Make a table for each rule.", "y = 2x: 0, 2, 4, 6. y = x²: 0, 1, 4, 9"], ["Plot both on one grid.", "a straight line and a curve"], ["Find where they meet.", "(0, 0) and (2, 4)"]]},
     "ido": {"q": "Compare the graphs of y = 2x and y = x² for x from 0 to 3.", "steps": ["y = 2x: 0, 2, 4, 6. A straight line", "y = x²: 0, 1, 4, 9. A curve", "They meet at (0, 0) and (2, 4)"],
             "graph": cg(G6, G6, lines=[LN4(m=2, c=0)], segs=CURVE(lambda x: x * x, -2.4, 2.4), pts=DOTS([(0, 0), (2, 4)]))},
     "wedo": {"q": "Compare the graphs of y = x + 2 and y = x² for x from −1 to 3.", "steps": ["y = x + 2: 1, 2, 3, 4, 5. A straight line", "y = x²: 1, 0, 1, 4, 9. A curve", "They meet at (−1, 1) and (2, 4)"],
              "graph": cg(G6, G6, lines=[LN4(m=1, c=2)], segs=CURVE(lambda x: x * x, -2.4, 2.4))}}],
   "cloze": {"text": "A {linear} relationship makes a straight line. y = x² makes a {curve}, so it is non-linear. The points (0, 0), (1, 2) and (2, 4) lie on a {straight} line.",
             "extra": ["circle", "bent", "square"]},
   "mcqs": [
    {"q": "Which rule is linear?", "opts": ["y = 3x − 1", "y = x²", "y = 12 ÷ x", "y = x² + 1"], "ans": "A",
     "why": ["✓ x is multiplied by 3 and 1 is taken away: its graph is a straight line", "x² makes a curve", "12 ÷ x makes a curve", "x² + 1 makes a curve"], "notes": ""},
    {"q": "(−1, 1), (0, 0), (1, 1) and (2, 4) are plotted. What shape do they make?", "opts": ["a curve", "a straight line", "a horizontal line", "a vertical line"], "ans": "A",
     "why": ["✓ they go down, then up: a U-shaped curve", "A straight line can't go down and then up again", "The y-values change", "The x-values change"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "Are (0, 1), (1, 2), (2, 4) and (3, 8) linear?",
     "lines": ["The points go up every time", "So they lie on a straight line", "So it is linear"], "wrong": 1,
     "why": "Going up every time isn't enough. y goes up 1, then 2, then 4: the steps get bigger, so the points curve.",
     "fix": ["The points go up every time", "But they go up 1, then 2, then 4", "So it is non-linear"], "notes": "Plot them: the curve is easy to see."}],
   "activity": {"title": "Linear or not?", "mins": 7,
    "tiers": {"green": [
       {"q": "Is the graph linear or non-linear?", "a": "Non-linear: it is a curve"},
       {"q": "Do (0, 3), (1, 4), (2, 5) and (3, 6) lie on a straight line?", "a": "Yes"},
       {"q": "Do (0, 0), (1, 1), (2, 4) and (3, 9) lie on a straight line?", "a": "No"},
       {"q": "Is y = 4x + 1 linear?", "a": "Yes"},
       {"q": "y = x². Find y when x = 3.", "a": "9"}],
     "yellow": [
       {"q": "y = x² − 2. Complete the table of values for x = −2, 0 and 2.", "a": "2, −2, 2"},
       {"q": "Do (−1, 5), (0, 3), (1, 1) and (2, −1) lie on a straight line?", "a": "Yes: down 2 each time"},
       {"q": "Which of y = 2x + 3, y = 10 − x, y = x² + 3 and x + y = 4 is non-linear?", "a": "y = x² + 3"},
       {"q": "At which two points do y = x² and y = x meet?", "a": "(0, 0) and (1, 1)"},
       {"q": "Do (1, 12), (2, 6), (3, 4) and (4, 3) lie on a straight line?", "a": "No"}],
     "red": [
       {"q": "y = x² + x. Find y when x = −3.", "a": "6"},
       {"q": "At which two points do y = x² and y = x + 2 meet?", "a": "(−1, 1) and (2, 4)"},
       {"q": "Which of (0, 1), (1, 3), (2, 5) and (3, 8) is not on the straight line through the others?", "a": "(3, 8)"},
       {"q": "y = x² − 4 crosses the x-axis at two points. Write them.", "a": "(−2, 0) and (2, 0)"},
       {"q": "(0, a), (1, 5), (2, 8) and (3, 11) lie on a straight line. Find a.", "a": "2"}]},
    "graph": {"tier": "green", **SQP(-3, ())}},
   "hinge": {"q": "y = x² gives (−2, 4), (−1, 1), (0, 0), (1, 1) and (2, 4). What shape do the points make?", "opts": ["a U-shaped curve", "a straight line", "a V shape with straight sides", "a horizontal line"], "ans": "A", "fs": "26",
    "why": ["✓ they go down, then up, along a smooth curve", "A straight line can't go down and then up again", "The steps are 3, 1, 1, 3: not equal, so the sides aren't straight", "The y-values change"], "notes": ""}},
  {"short": "Patterns in coordinates", "title": "Patterns in the coordinates of a linear graph", "los": "Objective 2", "sectionAnim": "steps",
   "concept": {"title": "A constant step",
    "points": ["In a table of values for a linear relationship, each time x goes up by 1, y changes by the same amount.",
               "y = 3x − 1: x = 0, 1, 2, 3 gives y = −1, 2, 5, 8. The step is +3 every time.",
               "If the steps are not all the same, the relationship is non-linear: y = x² gives 0, 1, 4, 9 (steps of +1, +3, +5)."],
    "key": "Linear: the same step every time",
    "graph": STEPG(3, -1, [0, 1, 2]),
    "notes": "A constant step is what makes the points line up."},
   "pairs": [
    {"change": "finding the step.",
     "method": {"title": "Find the step in y", "steps": [["Check that x goes up by 1 each time.", "0, 1, 2, 3"], ["Find each change in y.", "−1, 2, 5, 8: +3, +3, +3"], ["All the same: linear.", "a constant step of +3"]]},
     "ido": {"q": "x = 0, 1, 2 and 3 gives y = −1, 2, 5 and 8. Is it linear?", "steps": ["x goes up by 1 each time", "y: +3, +3, +3", "The same step every time: linear"]},
     "wedo": {"q": "x = 0, 1, 2 and 3 gives y = 2, 3, 5 and 8. Is it linear?", "steps": ["x goes up by 1 each time", "y: +1, +2, +3", "The steps change: non-linear"]}},
    {"change": "predicting points.",
     "method": {"title": "Predict missing values", "steps": [["Find the step.", "(1, 4), (2, 7), (3, 10): +3"], ["Add the step to go forwards.", "x = 4: 13, x = 5: 16"], ["Take it away to go backwards.", "x = 0: 1"]]},
     "ido": {"q": "(1, 4), (2, 7) and (3, 10) are on a straight line. Find y when x = 0 and when x = 5.", "steps": ["The step is +3", "Backwards: x = 0 gives 4 − 3 = 1", "Forwards: 13, then 16 when x = 5"]},
     "wedo": {"q": "(2, 9), (3, 7) and (4, 5) are on a straight line. Find y when x = 0 and when x = 6.", "steps": ["The step is −2", "Backwards: x = 1 gives 11, x = 0 gives 13", "Forwards: 3, then 1 when x = 6"]}},
    {"change": "bigger steps in x.",
     "method": {"title": "When x goes up in bigger steps", "steps": [["Find how much x goes up.", "0, 2, 4: up 2"], ["Find how much y goes up.", "1, 7, 13: up 6"], ["Share the step out.", "up 6 for 2 across is up 3 for 1 across"]]},
     "ido": {"q": "(0, 1), (2, 7) and (4, 13) are on a straight line. Find y when x = 1.", "steps": ["x goes up 2, y goes up 6", "So y goes up 3 for each 1 in x", "x = 1: 1 + 3 = 4"]},
     "wedo": {"q": "(0, 10), (3, 4) and (6, −2) are on a straight line. Find y when x = 1.", "steps": ["x goes up 3, y goes down 6", "So y goes down 2 for each 1 in x", "x = 1: 10 − 2 = 8"]}}],
   "cloze": {"text": "For a linear relationship, each time x goes up by 1, y changes by the {same} amount. For (0, 2), (1, 5) and (2, 8), the step is {3}, so when x = 3, y = {11}.",
             "extra": ["different", "2", "10"]},
   "mcqs": [
    {"q": "x = 0, 1 and 2. Which y-values make points on a straight line?", "opts": ["2, 5, 8", "1, 2, 4", "0, 1, 4", "5, 3, 2"], "ans": "A",
     "why": ["✓ y goes up 3 each time", "y goes up 1, then 2", "y goes up 1, then 3", "y goes down 2, then 1"], "notes": ""},
    {"q": "(1, 6), (2, 10) and (3, 14) are on a straight line. What is y when x = 5?", "opts": ["22", "18", "30", "24"], "ans": "A",
     "why": ["✓ the step is +4: 14, 18, 22", "18 is when x = 4: one more step", "30 is 6 × 5: y isn't 6 times x", "24 adds 5 each time: the step is 4"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "(2, 9), (3, 12) and (4, 15) are on a straight line. Find y when x = 0.",
     "lines": ["The step is +3", "So x = 0 gives 9 − 3 = 6", "(0, 6)"], "wrong": 1,
     "why": "x = 0 is two steps back from x = 2, so take away 3 twice.",
     "fix": ["The step is +3", "x = 1 gives 9 − 3 = 6, then x = 0 gives 6 − 3 = 3", "(0, 3)"], "notes": "Count the steps in x first."}],
   "activity": {"title": "Patterns in coordinates", "mins": 7,
    "tiers": {"green": [
       {"q": "x = 0, 1, 2 and 3 gives y = 4, 6, 8 and 10. What is the step in y?", "a": "+2"},
       {"q": "x = 0, 1, 2 and 3 gives y = 1, 2, 4 and 7. Is it linear?", "a": "No: the steps are 1, 2, 3"},
       {"q": "(1, 5), (2, 8) and (3, 11) are on a straight line. Find y when x = 4.", "a": "14"},
       {"q": "(0, 10), (1, 8) and (2, 6) are on a straight line. Find y when x = 3.", "a": "4"},
       {"q": "x = 0, 1, 2 and 3 gives y = −3, −1, 1 and 3. Is it linear?", "a": "Yes: +2 each time"}],
     "yellow": [
       {"q": "(1, 4), (2, 7) and (3, 10) are on a straight line. Find y when x = 0.", "a": "1"},
       {"q": "(2, 9), (3, 7) and (4, 5) are on a straight line. Find y when x = 6.", "a": "1"},
       {"q": "(0, 1), (2, 7) and (4, 13) are on a straight line. Find y when x = 1.", "a": "4"},
       {"q": "x = 1, 2, 3 and 4 gives y = 3, 6, 11 and 18. Is it linear?", "a": "No: the steps are 3, 5, 7"},
       {"q": "(3, 5) and (4, 9) are on a straight line. Find y when x = 10.", "a": "33"}],
     "red": [
       {"q": "(0, 10), (3, 4) and (6, −2) are on a straight line. Find y when x = 1.", "a": "8"},
       {"q": "(2, 3) and (5, 12) are on a straight line. Find y when x = 0.", "a": "−3"},
       {"q": "(1, a), (2, 7) and (3, 11) are on a straight line. Find a.", "a": "3"},
       {"q": "A straight line goes up 5 in y for every 1 in x, and goes through (0, −2). Find y when x = 7.", "a": "33"},
       {"q": "(1, 2), (3, 8) and (5, k) are on a straight line. Find k.", "a": "14"}]}},
   "problem": {"title": "The candle",
    "context": "A candle is 24 cm tall when it is lit. After 1, 2 and 3 hours it is 21 cm, 18 cm and 15 cm tall.",
    "question": "(a) Is the relationship between time and height linear? Explain. (b) Predict the height after 5 hours. (c) After how many hours does the candle burn out? (d) Plot the points and draw the graph.",
    "think": ["Find the step in the height each hour.", "Keep taking the step away.", "Burnt out means a height of 0 cm."],
    "graph": cg((0, 9, 1), (0, 24, 4)),
    "answer": ["(a) Yes: the height goes down 3 cm every hour, a constant step.", "(b) After 5 hours the candle is 24 − 15 = 9 cm tall.", "(c) It burns out after 24 ÷ 3 = 8 hours.", "(d) A straight line from (0, 24) down to (8, 0)."],
    "notes": "Time can't be negative, and the line stops at (8, 0)."},
   "hinge": {"q": "(1, 7), (2, 11) and (3, 15) are on a straight line. What is y when x = 0?", "opts": ["3", "7", "4", "−1"], "ans": "A", "fs": "30",
    "why": ["✓ one step back: 7 − 4 = 3", "7 is when x = 1", "4 is the step, not the value", "That goes back two steps"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "y = x². Complete the table of values for x = 0, 1, 2 and 3.", "0, 1, 4, 9", ["0 × 0 = 0, 1 × 1 = 1", "2 × 2 = 4", "3 × 3 = 9"],
        tw("y = x² + 1. Complete the table of values for x = −1, 0, 1 and 2.", "2, 1, 2, 5", ["(−1)² + 1 = 2", "0 + 1 = 1, 1 + 1 = 2", "4 + 1 = 5"])),
   item("LO2", "x = 0, 1, 2 and 3 gives y = 5, 7, 9 and 11. What is the step in y? Is it linear?", "+2 each time: linear", ["+2, +2, +2", "The same each time", "Linear"],
        tw("x = 0, 1, 2 and 3 gives y = 1, 4, 9 and 16. What are the steps in y? Is it linear?", "+3, +5, +7: not linear", ["+3, +5, +7", "They change", "Non-linear"])),
   item("LO1", "Is the graph linear or non-linear? Explain.", "Non-linear: it is a curve", ["It bends", "Not a straight line", "Non-linear"],
        tw("Is the graph linear or non-linear? Explain.", "Linear: it is a straight line", ["It doesn't bend", "A straight line", "Linear"], graph=LINEP(2, -3, (), labels=False)),
        graph=SQP(-2, (), labels=False)),
   item("LO2", "(1, 3), (2, 5) and (3, 7) are on a straight line. Find y when x = 4 and when x = 5.", "9 and 11", ["The step is +2", "7 + 2 = 9", "9 + 2 = 11"],
        tw("(0, 8), (1, 6) and (2, 4) are on a straight line. Find y when x = 3 and when x = 4.", "2 and 0", ["The step is −2", "4 − 2 = 2", "2 − 2 = 0"])),
   item("LO1", "Do (0, 2), (1, 4), (2, 8) and (3, 16) lie on a straight line? Explain.", "No: the steps are 2, 4, 8", ["+2, +4, +8", "Not the same", "No"],
        tw("Do (0, 7), (1, 4), (2, 1) and (3, −2) lie on a straight line? Explain.", "Yes: down 3 each time", ["−3, −3, −3", "The same each time", "Yes"]))],
  "silver": [
   item("LO2", "(2, 5), (3, 8) and (4, 11) are on a straight line. Find y when x = 0 and when x = 10.", "−1 and 29", ["The step is +3", "Back 2 steps: 5 − 6 = −1", "Forward 6 steps from x = 4: 11 + 18 = 29"],
        tw("(1, 9), (2, 5) and (3, 1) are on a straight line. Find y when x = 0 and when x = 6.", "13 and −11", ["The step is −4", "Back 1: 13", "Forward 3 from x = 3: 1 − 12 = −11"])),
   item("LO1", "y = x² − 4. Complete the table of values for x = −3, −1, 0, 1 and 3. Is it linear?", "5, −3, −4, −3, 5: non-linear", ["9 − 4 = 5, 1 − 4 = −3", "0 − 4 = −4", "It goes down then up: non-linear"],
        tw("y = 10 − x². Complete the table of values for x = −3, −1, 0, 1 and 3. Is it linear?", "1, 9, 10, 9, 1: non-linear", ["10 − 9 = 1, 10 − 1 = 9", "10 − 0 = 10", "Up then down: non-linear"])),
   item("LO2", "(0, 3), (2, 11) and (4, 19) are on a straight line. Find y when x = 1 and when x = 3.", "7 and 15", ["Up 8 for 2 across", "Up 4 for 1 across", "7 and 15"],
        tw("(0, 20), (5, 10) and (10, 0) are on a straight line. Find y when x = 1 and when x = 4.", "18 and 12", ["Down 10 for 5 across", "Down 2 for 1 across", "18 and 12"])),
   item("LO1", "Find the two points where y = x² and y = 2x meet.", "(0, 0) and (2, 4)", ["Make both tables", "x = 0: 0 and 0", "x = 2: 4 and 4"],
        tw("Find the two points where y = x² and y = 3x meet.", "(0, 0) and (3, 9)", ["Make both tables", "x = 0: 0 and 0", "x = 3: 9 and 9"])),
   item("LO2", "(0, 4), (1, 7), (2, 10), (3, 12) and (4, 16) should be linear, but one point is wrong. Which one, and what should it be?", "(3, 12) should be (3, 13)", ["Steps: 3, 3, 2, 4", "The step should be +3", "(3, 13)"],
        tw("(0, 9), (1, 7), (2, 6), (3, 3) and (4, 1) should be linear, but one point is wrong. Which one, and what should it be?", "(2, 6) should be (2, 5)", ["Steps: −2, −1, −3, −2", "The step should be −2", "(2, 5)"]))],
  "gold": [
   item("LO2", "(3, 10) and (7, 22) are on a straight line. Find y when x = 0.", "1", ["Up 12 for 4 across", "Up 3 for 1 across", "Back 3 steps: 10 − 9 = 1"],
        tw("(2, 1) and (6, −11) are on a straight line. Find y when x = 0.", "7", ["Down 12 for 4 across", "Down 3 for 1 across", "Back 2 steps: 1 + 6 = 7"])),
   item("LO1", "Explain why y = x² is non-linear, using the steps in its table of values.", "x = 0, 1, 2, 3 gives 0, 1, 4, 9: the steps are 1, 3, 5, not equal", ["0, 1, 4, 9", "Steps 1, 3, 5", "Not constant: non-linear"],
        tw("Explain why y = 12 ÷ x is non-linear.", "x = 1, 2, 3, 4 gives 12, 6, 4, 3: the steps are −6, −2, −1, not equal", ["12, 6, 4, 3", "Steps −6, −2, −1", "Not constant: non-linear"])),
   item("LO2", "A straight line goes through (1, 4) and (4, 13). Write its rule as y = …", "y = 3x + 1", ["Up 9 for 3 across: 3 for 1", "x = 0: 4 − 3 = 1", "y = 3x + 1"],
        tw("A straight line goes through (2, 1) and (5, 7). Write its rule as y = …", "y = 2x − 3", ["Up 6 for 3 across: 2 for 1", "x = 0: 1 − 4 = −3", "y = 2x − 3"])),
   item("LO1", "At which two points do y = x² − 2 and y = x meet?", "(−1, −1) and (2, 2)", ["Make both tables", "x = −1: −1 and −1", "x = 2: 2 and 2"],
        tw("At which two points do y = x² − 3 and y = 2x meet?", "(−1, −2) and (3, 6)", ["Make both tables", "x = −1: −2 and −2", "x = 3: 6 and 6"])),
   item("LO2", "(a, 5), (a + 1, 9) and (a + 2, 13) are on a straight line through (0, 1). Find a.", "1", ["The step is +4", "From (0, 1): 1 + 4a = 5", "a = 1"],
        tw("(b, 2), (b + 1, 5) and (b + 2, 8) are on a straight line through (0, −4). Find b.", "2", ["The step is +3", "From (0, −4): −4 + 3b = 2", "b = 2"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Do (0, 4), (1, 6), (2, 9) and (3, 13) lie on a straight line? Explain.", "a": "No: the steps are 2, 3, 4, not equal"},
           {"q": "(1, 5), (2, 9) and (3, 13) are on a straight line. Find y when x = 0 and when x = 6.", "a": "1 and 25"}],
 "exitB": [{"q": "Is y = x² + 2 linear? Use its table of values for x = 0, 1, 2 and 3 to explain.", "a": "No: 2, 3, 6, 11 go up 1, 3, 5"},
           {"q": "(2, 10), (3, 8) and (4, 6) are on a straight line. Find y when x = 0.", "a": "14"}],
 "plenary": {"q": "How can you tell whether a relationship is linear from its graph, and from its table of values?",
   "follow": "Next lesson: gradient, a number for how steep a straight line is.",
   "graph": cg(G6, G6, lines=[LN4(m=2, c=-1)], segs=CURVE(lambda x: x * x - 2, -2.9, 2.9)),
   "notes": "Graph: straight line or curve. Table: the same step in y each time, or not."},
}
save(Ld, "u4-l6")
