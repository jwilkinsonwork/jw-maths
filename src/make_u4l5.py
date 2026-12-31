# Builds u4-l5.json: Year 8 Unit 4 Lesson 5, Relating ordinates (coordinates from a relationship; drawing the graph of a relationship)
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
def f(k, c): return lambda x: k * x + c          # y = kx + c ("the coordinates add up to s" is k = -1, c = s)
def on(k, c, p): return p[1] == k * p[0] + c
def cross(k1, c1, k2, c2): x = (c2 - c1) / (k1 - k2); return (x, k1 * x + c1)
assert (3 * 3 == 9) and 3 * -2 - 4 == -10 and min(n for n in range(-9, 20) if 2 * n > 9) == 5                                                   # Do Now
# cycle 1
assert [f(1, 3)(x) for x in (-1, 0, 1, 2)] == [2, 3, 4, 5] and [f(2, 0)(x) for x in (-2, 0, 1, 3)] == [-4, 0, 2, 6]
assert [f(2, -1)(x) for x in (-1, 0, 2, 3)] == [-3, -1, 3, 5] and [f(3, 2)(x) for x in (-2, 0, 1, 2)] == [-4, 2, 5, 8]
assert on(2, -1, (4, 7)) and not on(3, 2, (-2, -6)) and f(3, 2)(-2) == -4
assert on(1, 4, (-1, 3)) and not on(1, 4, (3, -1)) and f(2, -1)(-3) == -7 and 3 * -2 + 1 == -5
assert f(1, 2)(5) == 7 and f(2, 0)(-3) == -6 and [f(1, 3)(x) for x in (0, 1, 2)] == [3, 4, 5] and on(3, 0, (2, 6)) and f(-1, 5)(2) == 3
assert [f(2, -1)(x) for x in (-1, 0, 2)] == [-3, -1, 3] and f(-1, 4)(-2) == 6 and on(3, 1, (-2, -5)) and [x for x in range(-20, 20) if f(1, -4)(x) == 3] == [7]
assert f(3, -2)(-2) == -8 and [x for x in range(-20, 20) if f(2, 3)(x) == -5] == [-4] and [a for a in range(-20, 20) if f(3, 1)(a) == 10] == [3] and f(-1, 1)(4) == -3
assert [p for p in [(-1, 4), (2, 1), (4, -2), (0, 3)] if not on(-1, 3, p)] == [(4, -2)]
assert f(3, -2)(-1) == -5                                                                                                                        # hinge 1
# cycle 2
assert [f(1, 2)(x) for x in (-3, 0, 3)] == [-1, 2, 5] and [f(2, 0)(x) for x in (-2, 0, 2)] == [-4, 0, 4]
assert all(on(1, -1, p) for p in [(0, -1), (1, 0), (2, 1), (4, 3)]) and all(on(3, 0, p) for p in [(0, 0), (1, 3), (2, 6)])
assert f(1, 2)(1.5) == 3.5 and [x / 2 for x in range(-20, 20) if f(2, 0)(x / 2) == 3] == [1.5]
assert all(on(1, 3, p) for p in [(0, 3), (1, 4), (2, 5)]) and on(2, -1, (3, 5)) and not on(2, -1, (2, 4)) and all(on(1, 1, p) for p in [(0, 1), (1, 2), (2, 3)])
assert f(1, 1)(2) == 3                                                                                                                            # misconception
assert all(on(1, 1, p) for p in [(0, 1), (1, 2), (2, 3)]) and on(1, 4, (3, 7)) and f(2, 0)(4) == 8 and all(on(3, 0, p) for p in [(0, 0), (1, 3), (2, 6)]) and f(1, 3)(0) == 3
assert all(on(2, -1, p) for p in [(-1, -3), (0, -1), (1, 1), (2, 3)]) and [a for a in range(-20, 20) if on(-1, 6, (a, -2))] == [8] and f(1, -4)(4) == 0 and on(2, -1, (-2, -5))
assert cross(1, 1, 2, -2) == (3, 4) and [x for x in range(-20, 20) if f(2, 6)(x) == 0] == [-3] and 5 - 3 * 2 == -1 and all(on(1, 4, p) for p in [(0, 4), (2, 6)]) and on(1, 2, (2, 4)) and on(-1, 6, (2, 4))
assert on(1, 3, (-2, 1)) and not on(2, 1, (-2, 1)) and not on(-1, 3, (-2, 1)) and not on(1, -3, (-2, 1))                                        # hinge 2
# problem: the taxi
assert [f(2, 3)(x) for x in range(5)] == [3, 5, 7, 9, 11] and [x for x in range(30) if f(2, 3)(x) == 15] == [6]
# practice
assert f(1, 6)(-2) == 4 and f(4, 0)(-3) == -12 and [f(2, 1)(x) for x in range(4)] == [1, 3, 5, 7] and [f(1, -2)(x) for x in (-1, 0, 1, 2)] == [-3, -2, -1, 0]
assert on(-1, 7, (5, 2)) and not on(3, 0, (3, 10)) and on(2, 1, (4, 9)) and not on(1, 2, (-1, 2))
assert [f(2, -3)(x) for x in (-2, 0, 2, 4)] == [-7, -3, 1, 5] and [f(-1, 5)(x) for x in (-1, 1, 3, 5)] == [6, 4, 2, 0]
assert [x for x in range(-20, 20) if f(2, 5)(x) == 1] == [-2] and [x for x in range(-20, 20) if f(3, -4)(x) == 11] == [5]
assert f(2, -6)(0) == -6 and f(2, -6)(3) == 0 and f(-1, 4)(4) == 0 and all(on(2, -1, p) for p in [(0, -1), (1, 1), (2, 3)]) and all(on(-1, 5, p) for p in [(0, 5), (1, 4), (2, 3)])
assert [f(3, -1)(x) for x in (-1, 0, 1, 2)] == [-4, -1, 2, 5] and [f(-1, 3)(x) for x in (-1, 0, 4)] == [4, 3, -1]
assert cross(1, 5, 3, -1) == (3, 8) and cross(2, 1, -1, 7) == (2, 5) and [a for a in range(-20, 20) if a + 6 == 3 * a] == [3] and [b for b in range(-20, 20) if 10 - b == 4 * b] == [2]
assert -12 / 3 == -4 and 5 - (-2) == 7 and all(on(3, 2, p) for p in [(0, 2), (1, 5), (2, 8)]) and all(on(-1, 6, p) for p in [(0, 6), (1, 5), (2, 4)])
assert [f(3, -1)(x) for x in (-1, 0, 2)] == [-4, -1, 5] and all(on(1, -2, p) for p in [(0, -2), (1, -1), (2, 0)]) and [f(-1, 6)(x) for x in (-2, 1, 4)] == [8, 5, 2] and on(2, 2, (-3, -4))   # exit

G6 = (-6, 6, 1)
def LINE(k, c, pts=(), labels=True, color="accent3"):
    """the line y = kx + c on the -6..6 grid, with some of its points marked"""
    return cg(G6, G6, pts=[P(x, k * x + c, label=(f"({x}, {k * x + c})".replace("-", "−") if labels else None), color="accent2", left=x > 2) for x in pts], lines=[LN4(m=k, c=c, color=color)])
def PTS(*ps, color="accent2"): return cg(G6, G6, pts=[P(x, y, label=f"({x}, {y})".replace("-", "−"), color=color, left=x > 2) for x, y in ps])

Ld = {
 "id": "U4-L5", "unit": "Year 8 · Linear graphs", "title": "Relating ordinates",
 "objectives": [
  {"n": "1", "short": "Coordinates from a rule", "head": "Coordinates from a relationship",
   "text": "I can use a rule that connects x and y to complete a table of values and write coordinates that fit it.",
   "pos": "Understand a graph represents a relationship between the ordinates; be able to generate coordinates from a description of a relationship between the ordinates", "cycle": "Part 1"},
  {"n": "2", "short": "Drawing the graph", "head": "Drawing the graph of a relationship",
   "text": "I can plot the coordinates from a table of values, draw the straight line through them, and read the rule back from a line.",
   "pos": "Be able to draw a line graph from a set of generated coordinates; experience connecting verbal and graphical descriptions of linear relationships", "cycle": "Part 2"}],
 "timing": TIMING("coordinates from a relationship", "drawing the graph of a relationship"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper or printed grids, rulers and sharp pencils. Exit ticket B slips.",
 "prereq": [
  {"title": "Substitution", "remind": "Put the number in place of the letter, then work it out.", "eg": "2x − 1 when x = 4: 8 − 1 = 7"},
  {"title": "Negative numbers", "remind": "A positive times a negative is negative.", "eg": "3 × −2 = −6"},
  {"title": "Plotting points", "remind": "x across first, then y up or down.", "eg": "(−2, 3): 2 left, 3 up"}],
 "explore": {"title": "the rule plotter",
  "intro": "A guided investigation, then free play. Plot points that fit a rule and watch the line appear, or choose the rule that a line shows, then see why.",
  "prompts": ["What do you notice about the points that fit a rule?", "Is a point between your points on the line? Does it fit the rule?", "How can you tell the rule from three points on the line?", "What changes about the line when the 2 in y = x + 2 changes?"]},
 "keywords": [KW["ordinate"], KW["table of values"], KW["plot"], KW["straight line"], KW["linear"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U4 L4 Lattice points", "q": "How many lattice points are in the region 0 ≤ x ≤ 2 and 1 ≤ y ≤ 3?", "a": "9: 3 values of x times 3 values of y"},
  {"tag": "LAST WEEK · Y8 U3 L5 Forming inequalities", "q": "Double a number n is more than 9. What is the smallest integer n can be?", "a": "5, because 2n > 9 means n > 4.5"},
  {"tag": "LAST MONTH · Y8 U2 L1 Expressions and equations", "q": "Work out 3x − 4 when x = −2.", "a": "−10"},
  {"tag": "LAST YEAR · Y7 U10 L1 The 2-D coordinate axes", "q": "A point is 3 left of the origin and 2 up. Write its coordinates.", "a": "(−3, 2)"}],
 "cycles": [
  {"short": "Coordinates from a rule", "title": "Coordinates from a relationship", "los": "Objective 1", "sectionAnim": "table",
   "concept": {"title": "A rule connects x and y",
    "points": ["\"y is 2 more than x\" is a relationship between the ordinates (the coordinates). (1, 3), (4, 6) and (−2, 0) all fit it.",
               "To find coordinates that fit, choose some values of x, use the rule to work out each y, and write them in a table of values.",
               "We can write the rule as y = x + 2."],
    "key": "Choose x, work out y, write (x, y)",
    "graph": PTS((-2, 0), (1, 3), (4, 6)),
    "notes": "Ask: which other points fit? Pupils often notice they line up before being told."},
   "pairs": [
    {"change": "a table of values.",
     "method": {"title": "Complete a table of values", "steps": [["Read the rule.", "y is 3 more than x"], ["Put each x into the rule.", "x = −1: −1 + 3 = 2"], ["Write each pair as a coordinate.", "(−1, 2)"]]},
     "ido": {"q": "y is 3 more than x. Complete the table of values for x = −1, 0, 1 and 2.", "steps": ["x = −1: y = −1 + 3 = 2", "x = 0: y = 3, and x = 1: y = 4", "x = 2: y = 5. Coordinates (−1, 2), (0, 3), (1, 4), (2, 5)"]},
     "wedo": {"q": "y is double x. Complete the table of values for x = −2, 0, 1 and 3.", "steps": ["x = −2: y = 2 × −2 = −4", "x = 0: y = 0, and x = 1: y = 2", "x = 3: y = 6. Coordinates (−2, −4), (0, 0), (1, 2), (3, 6)"]}},
    {"change": "a two-step rule.",
     "method": {"title": "A two-step rule", "steps": [["Do the steps in order.", "double x, then subtract 1"], ["Work out y for each x.", "x = 3: 6 − 1 = 5"], ["Write the coordinates.", "(3, 5)"]]},
     "ido": {"q": "y is double x, subtract 1. Find y when x = −1, 0, 2 and 3.", "steps": ["x = −1: −2 − 1 = −3", "x = 0: −1, and x = 2: 4 − 1 = 3", "x = 3: 6 − 1 = 5"]},
     "wedo": {"q": "y is 3 times x, add 2. Find y when x = −2, 0, 1 and 2.", "steps": ["x = −2: −6 + 2 = −4", "x = 0: 2, and x = 1: 3 + 2 = 5", "x = 2: 6 + 2 = 8"]}},
    {"change": "checking a point.",
     "method": {"title": "Does a point fit the rule?", "steps": [["Put the x-coordinate into the rule.", "(4, 7): double 4, subtract 1"], ["Compare the answer with the y-coordinate.", "8 − 1 = 7"], ["The same: it fits. Different: it doesn't.", "7 = 7: it fits"]]},
     "ido": {"q": "Does (4, 7) fit the rule \"y is double x, subtract 1\"?", "steps": ["Double 4 is 8", "8 − 1 = 7", "7 is the y-coordinate, so yes"]},
     "wedo": {"q": "Does (−2, −6) fit the rule \"y is 3 times x, add 2\"?", "steps": ["3 × −2 = −6", "−6 + 2 = −4", "−4 is not −6, so no"]}}],
   "cloze": {"text": "In a table of values, you choose the values of {x} and use the {rule} to work out each y. For \"y is double x\", the point (3, {6}) fits.",
             "extra": ["graph", "5", "y"]},
   "mcqs": [
    {"q": "Which point fits \"y is 4 more than x\"?", "opts": ["(−1, 3)", "(3, −1)", "(2, 8)", "(4, 0)"], "ans": "A",
     "why": ["✓ −1 + 4 = 3", "x and y are swapped: for x = 3, y is 7", "8 is 4 times 2, not 4 more", "4 more than 4 is 8, not 0"], "notes": ""},
    {"q": "For \"y is double x, subtract 1\", what is y when x = −3?", "opts": ["−7", "−5", "−4", "5"], "ans": "A",
     "why": ["✓ double −3 is −6, then −6 − 1 = −7", "That is −6 + 1: add, not subtract", "That is −3 − 1: x wasn't doubled", "Double −3 is −6, not 6"], "notes": ""}],
   "miscons": [
    {"who": "Ruby", "task": "y is 3 times x, add 1. Find the coordinates when x = −2.",
     "lines": ["3 × −2 = 6", "6 + 1 = 7", "(−2, 7)"], "wrong": 0,
     "why": "3 × −2 = −6: a positive times a negative is negative.",
     "fix": ["3 × −2 = −6", "−6 + 1 = −5", "(−2, −5)"], "notes": "Plotting helps: (−2, 7) would be far away from the other points of the rule."}],
   "activity": {"title": "Coordinates from a rule", "mins": 7,
    "tiers": {"green": [
       {"q": "y is 2 more than x. Find y when x = 5.", "a": "7"},
       {"q": "y is double x. Find y when x = −3.", "a": "−6"},
       {"q": "y is 3 more than x. Complete the table of values for x = 0, 1 and 2.", "a": "3, 4, 5"},
       {"q": "Does (2, 6) fit the rule \"y is 3 times x\"?", "a": "Yes: 3 × 2 = 6"},
       {"q": "x + y = 5. Find y when x = 2.", "a": "3"}],
     "yellow": [
       {"q": "y is double x, subtract 1. Complete the table of values for x = −1, 0 and 2.", "a": "−3, −1, 3"},
       {"q": "x + y = 4. Find y when x = −2.", "a": "6"},
       {"q": "Write two coordinates that fit \"y is 5 more than x\".", "a": "Any two, like (0, 5) and (1, 6)"},
       {"q": "Does (−2, −5) fit the rule \"y is 3 times x, add 1\"?", "a": "Yes: 3 × −2 + 1 = −5"},
       {"q": "y is 4 less than x. Find x when y = 3.", "a": "7"}],
     "red": [
       {"q": "y is 3 times x, subtract 2. Find y when x = −2.", "a": "−8"},
       {"q": "y is double x, add 3. Find x when y = −5.", "a": "−4"},
       {"q": "The point (a, 10) fits \"y is 3 times x, add 1\". Find a.", "a": "3"},
       {"q": "The point (4, b) fits x + y = 1. Find b.", "a": "−3"},
       {"q": "Which of (−1, 4), (2, 1), (4, −2) and (0, 3) does not fit x + y = 3?", "a": "(4, −2)"}]}},
   "hinge": {"q": "For \"y is 3 times x, subtract 2\", what is y when x = −1?", "opts": ["−5", "−1", "1", "−9"], "ans": "A", "fs": "30",
    "why": ["✓ 3 × −1 = −3, then −3 − 2 = −5", "That is −3 + 2: add, not subtract", "3 × −1 is −3, not 3", "That subtracts first: 3 × (−1 − 2)"], "notes": ""}},
  {"short": "Drawing the graph", "title": "Drawing the graph of a relationship", "los": "Objective 2", "sectionAnim": "draw",
   "concept": {"title": "Plot the points, rule the line",
    "points": ["Plot the coordinates from a table of values. For rules like these, the points lie in a straight line.",
               "Rule the line through the points and past them. Every point on the line fits the rule, even the ones that weren't in the table.",
               "To read the rule from a line, read some points on it and see how each y is connected to its x."],
    "key": "Every point on the line fits the rule",
    "graph": LINE(1, 2, pts=(-3, 0, 3)),
    "notes": "(1.5, 3.5) is on the line y = x + 2 too: 1.5 + 2 = 3.5."},
   "pairs": [
    {"change": "drawing the line.",
     "method": {"title": "Draw the graph of a rule", "steps": [["Make a table of values.", "y = x + 2: x = −3, 0, 3"], ["Plot the points.", "(−3, −1), (0, 2), (3, 5)"], ["Rule a straight line through them.", "across the whole grid"]]},
     "ido": {"q": "Draw the graph of y = x + 2 for x from −3 to 3.", "steps": ["Table: (−3, −1), (0, 2), (3, 5)", "Plot the three points", "Rule a straight line through them"], "graph": LINE(1, 2, pts=(-3, 0, 3))},
     "wedo": {"q": "Draw the graph of y = 2x for x from −2 to 2.", "steps": ["y is double x: (−2, −4), (0, 0), (2, 4)", "Plot the three points", "Rule a straight line through them"], "graph": LINE(2, 0, pts=(-2, 0, 2))}},
    {"change": "reading a line.",
     "method": {"title": "Read the rule from a line", "steps": [["Read some points on the line.", "(0, −1), (1, 0), (2, 1)"], ["Compare each y with its x.", "y is 1 less than x"], ["Check with one more point.", "(4, 3) ✓: y = x − 1"]]},
     "ido": {"q": "Which rule does the line show?", "steps": ["Points: (0, −1), (1, 0), (2, 1)", "Each y is 1 less than its x", "y = x − 1"], "graph": LINE(1, -1, pts=(0, 1, 2))},
     "wedo": {"q": "Which rule does the line show?", "steps": ["Points: (0, 0), (1, 3), (2, 6)", "Each y is 3 times its x", "y = 3x"], "graph": LINE(3, 0, pts=(0, 1, 2))}},
    {"change": "using the line.",
     "method": {"title": "Use the line to find a point", "steps": [["Find the x-value on the x-axis.", "x = 1.5"], ["Go up or down to the line.", "the line is at 3.5"], ["Read across to the y-axis.", "(1.5, 3.5)"]]},
     "ido": {"q": "Use the line y = x + 2 to find y when x = 1.5.", "steps": ["Find 1.5 on the x-axis", "Go up to the line", "Read across: y = 3.5"], "graph": LINE(1, 2, pts=())},
     "wedo": {"q": "Use the line y = 2x to find x when y = 3.", "steps": ["Find 3 on the y-axis", "Go across to the line", "Read down: x = 1.5"], "graph": LINE(2, 0, pts=())}}],
   "cloze": {"text": "The points from a table of values lie in a {straight} line. Every point {on} the line fits the rule. The line through (0, 1), (1, 2) and (2, 3) is y = x + {1}.",
             "extra": ["curved", "off", "2"]},
   "mcqs": [
    {"q": "Which rule does the line through (0, 3), (1, 4) and (2, 5) show?", "opts": ["y = x + 3", "y = 3x", "y = x − 3", "x + y = 3"], "ans": "A",
     "why": ["✓ each y is 3 more than its x", "y = 3x would go through (1, 3) and (2, 6)", "y = x − 3 would go through (0, −3)", "x + y = 3 would go through (1, 2), not (1, 4)"], "notes": ""},
    {"q": "Which point is on the line y = 2x − 1?", "opts": ["(3, 5)", "(5, 3)", "(2, 4)", "(0, 1)"], "ans": "A",
     "why": ["✓ 2 × 3 − 1 = 5", "x and y are swapped: for x = 5, y is 9", "2 × 2 − 1 = 3, not 4", "2 × 0 − 1 = −1, not 1"], "notes": ""}],
   "miscons": [
    {"who": "Omar", "task": "Draw the graph of y = x + 1 for x = 0, 1 and 2.",
     "lines": ["Points (0, 1), (1, 2) and (2, 4)", "Plot the three points", "Join them with a curve"], "wrong": 0,
     "why": "For x = 2, y = 2 + 1 = 3, not 4. The points of a rule like this lie in a straight line, so a bend means a point is wrong.",
     "fix": ["Points (0, 1), (1, 2) and (2, 3)", "Plot the three points", "Rule a straight line through them"], "notes": "Plot three points, not two: the third one checks the other two."}],
   "activity": {"title": "Drawing the graph", "mins": 7,
    "tiers": {"green": [
       {"q": "Which rule does the line show: y = x − 1, y = x + 1, y = 2x or x + y = 1?", "a": "y = x + 1"},
       {"q": "Is (3, 7) on the line y = x + 4?", "a": "Yes: 3 + 4 = 7"},
       {"q": "The line y = 2x goes through (4, a). Find a.", "a": "8"},
       {"q": "Which rule fits (0, 0), (1, 3) and (2, 6): y = x + 3, y = 3x, y = x + 2 or x + y = 3?", "a": "y = 3x"},
       {"q": "Write the coordinates of the point where the line y = x + 3 crosses the y-axis.", "a": "(0, 3)"}],
     "yellow": [
       {"q": "Which rule fits (−1, −3), (0, −1), (1, 1) and (2, 3): y = x − 2, y = 2x + 1, y = 2x − 1 or y = 3x?", "a": "y = 2x − 1"},
       {"q": "The line x + y = 6 goes through (a, −2). Find a.", "a": "8"},
       {"q": "Write the coordinates of the point where the line y = x − 4 crosses the x-axis.", "a": "(4, 0)"},
       {"q": "Write two points on the line y = 3x − 2.", "a": "Any two, like (0, −2) and (1, 1)"},
       {"q": "Draw the graph of y = 2x − 1 for x from −2 to 3.", "a": "A straight line through (−2, −5), (0, −1) and (3, 5)"}],
     "red": [
       {"q": "Find the point where the lines y = x + 1 and y = 2x − 2 cross.", "a": "(3, 4)"},
       {"q": "Find the point where the line y = 2x + 6 crosses the x-axis.", "a": "(−3, 0)"},
       {"q": "The line y = 3x + c goes through (2, 5). Find c.", "a": "−1"},
       {"q": "Write a rule for a line through (0, 4) and (2, 6).", "a": "y = x + 4"},
       {"q": "Is (2, 4) on both the line y = x + 2 and the line x + y = 6?", "a": "Yes: 2 + 2 = 4 and 2 + 4 = 6"}]},
    "graph": {"tier": "green", **LINE(1, 1, pts=(0, 1, 2))}},
   "problem": {"title": "The taxi fare",
    "context": "A taxi costs £3 to start, plus £2 for each mile. A journey of x miles costs £y.",
    "question": "(a) Complete the table of values for x = 0, 1, 2, 3 and 4. (b) Write the rule as y = … (c) Plot the points and draw the line. (d) How far can you go for £15?",
    "think": ["Start at £3, then add £2 for every mile.", "y is double x, add 3.", "Find 15 on the y-axis and read across to the line."],
    "graph": cg((0, 8, 1), (0, 16, 2)),
    "answer": ["(a) The costs are £3, £5, £7, £9 and £11.", "(b) The rule is y = 2x + 3.", "(c) A straight line through (0, 3), (1, 5), (2, 7), (3, 9) and (4, 11).", "(d) 6 miles: 2 × 6 + 3 = 15."],
    "notes": "Only x ≥ 0 makes sense here, so the graph starts at (0, 3)."},
   "hinge": {"q": "Which line goes through (−2, 1)?", "opts": ["y = x + 3", "y = 2x + 1", "x + y = 3", "y = x − 3"], "ans": "A", "fs": "30",
    "why": ["✓ −2 + 3 = 1", "2 × −2 + 1 = −3, not 1", "−2 + 1 = −1, not 3", "−2 − 3 = −5, not 1"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "y is 6 more than x. Find y when x = −2.", "4", ["−2 + 6", "= 4", "4"],
        tw("y is 4 times x. Find y when x = −3.", "−12", ["4 × −3", "= −12", "−12"])),
   item("LO1", "y is double x, add 1. Complete the table of values for x = 0, 1, 2 and 3.", "1, 3, 5, 7", ["x = 0: 1", "x = 1: 3", "x = 2: 5, x = 3: 7"],
        tw("y is 2 less than x. Complete the table of values for x = −1, 0, 1 and 2.", "−3, −2, −1, 0", ["x = −1: −3", "x = 0: −2", "x = 1: −1, x = 2: 0"])),
   item("LO2", "Write the rule for the line.", "y = x + 2: y is 2 more than x", ["Points (0, 2), (1, 3), (2, 4)", "Each y is 2 more than x", "y = x + 2"],
        tw("Write the rule for the line.", "y = 2x: y is double x", ["Points (0, 0), (1, 2), (2, 4)", "Each y is double x", "y = 2x"], graph=LINE(2, 0, pts=(0, 1, 2))),
        graph=LINE(1, 2, pts=(0, 1, 2))),
   item("LO1", "Does (5, 2) fit the rule x + y = 7? Explain.", "Yes: 5 + 2 = 7", ["5 + 2", "= 7", "Yes"],
        tw("Does (3, 10) fit the rule \"y is 3 times x\"? Explain.", "No: 3 × 3 = 9, not 10", ["3 × 3 = 9", "9 is not 10", "No"])),
   item("LO2", "Is (4, 9) on the line y = 2x + 1? Explain.", "Yes: 2 × 4 + 1 = 9", ["2 × 4 = 8", "8 + 1 = 9", "Yes"],
        tw("Is (−1, 2) on the line y = x + 2? Explain.", "No: −1 + 2 = 1, not 2", ["−1 + 2 = 1", "1 is not 2", "No"]))],
  "silver": [
   item("LO1", "y is double x, subtract 3. Complete the table of values for x = −2, 0, 2 and 4.", "−7, −3, 1, 5", ["x = −2: −4 − 3 = −7", "x = 0: −3, x = 2: 1", "x = 4: 5"],
        tw("x + y = 5. Complete the table of values for x = −1, 1, 3 and 5.", "6, 4, 2, 0", ["y = 5 − x", "x = −1: 6, x = 1: 4", "x = 3: 2, x = 5: 0"])),
   item("LO1", "y is double x, add 5. Find x when y = 1.", "−2", ["2x + 5 = 1", "2x = −4", "x = −2"],
        tw("y is 3 times x, subtract 4. Find x when y = 11.", "5", ["3x − 4 = 11", "3x = 15", "x = 5"])),
   item("LO2", "Write the coordinates of the points where y = 2x − 6 crosses each axis.", "(0, −6) and (3, 0)", ["y-axis: x = 0, y = −6", "x-axis: y = 0, 2x = 6", "(0, −6) and (3, 0)"],
        tw("Write the coordinates of the points where x + y = 4 crosses each axis.", "(0, 4) and (4, 0)", ["x = 0: y = 4", "y = 0: x = 4", "(0, 4) and (4, 0)"])),
   item("LO2", "Write a rule for the line through (0, −1), (1, 1) and (2, 3).", "y = 2x − 1", ["y goes up 2 when x goes up 1", "Double x, then subtract 1", "y = 2x − 1"],
        tw("Write a rule for the line through (0, 5), (1, 4) and (2, 3).", "x + y = 5 (or y = 5 − x)", ["Each pair adds to 5", "x + y = 5", "y = 5 − x"])),
   item("LO2", "Draw the graph of y = 3x − 1 for x from −1 to 2.", "A straight line through (−1, −4), (0, −1), (1, 2) and (2, 5)", ["Table: −4, −1, 2, 5", "Plot the points", "Rule the line"],
        tw("Draw the graph of y = 3 − x for x from −1 to 4.", "A straight line through (−1, 4), (0, 3) and (4, −1)", ["Table: 4, 3, −1", "Plot the points", "Rule the line"]))],
  "gold": [
   item("LO2", "Find the point where y = x + 5 and y = 3x − 1 cross.", "(3, 8)", ["x + 5 = 3x − 1", "6 = 2x, so x = 3", "y = 8"],
        tw("Find the point where y = 2x + 1 and x + y = 7 cross.", "(2, 5)", ["x + 2x + 1 = 7", "3x = 6, so x = 2", "y = 5"])),
   item("LO1", "The point (a, a + 6) fits the rule \"y is 3 times x\". Find a.", "3", ["a + 6 = 3a", "6 = 2a", "a = 3"],
        tw("The point (b, 10 − b) fits the rule \"y is 4 times x\". Find b.", "2", ["10 − b = 4b", "10 = 5b", "b = 2"])),
   item("LO2", "Explain why the points of \"y is double x, add 1\" lie in a straight line.", "Each time x goes up 1, y goes up 2, so every step is the same", ["(0, 1), (1, 3), (2, 5)", "Up 2 each time x goes up 1", "Equal steps: a straight line"],
        tw("Explain why (1, 3), (2, 5) and (3, 8) can't all be on one of these straight lines.", "From x = 1 to 2, y goes up 2; from 2 to 3, it goes up 3. The steps aren't equal", ["Up 2, then up 3", "The steps aren't equal", "Not a straight line"])),
   item("LO2", "The line y = kx goes through (3, −12). Find k, and write another point on the line.", "k = −4; any point like (1, −4)", ["3k = −12", "k = −4", "x = 1: y = −4"],
        tw("The line y = x + c goes through (−2, 5). Find c, and write another point on the line.", "c = 7; any point like (0, 7)", ["−2 + c = 5", "c = 7", "x = 0: y = 7"])),
   item("LO1", "A rule gives (0, 2), (1, 5) and (2, 8). Describe it in words and write it as y = …", "y is 3 times x, add 2: y = 3x + 2", ["x = 0 gives 2", "y goes up 3 each time", "y = 3x + 2"],
        tw("A rule gives (0, 6), (1, 5) and (2, 4). Describe it in words and write it as a rule.", "The coordinates add up to 6: x + y = 6 (y = 6 − x)", ["0 + 6, 1 + 5, 2 + 4", "Each pair adds to 6", "x + y = 6"]))]},
 "exitWritten": True,
 "exitA": [{"q": "y is 3 times x, subtract 1. Complete the table of values for x = −1, 0 and 2.", "a": "−4, −1, 5"},
           {"q": "Which rule does the line through (0, −2), (1, −1) and (2, 0) show?", "a": "y = x − 2: y is 2 less than x"}],
 "exitB": [{"q": "x + y = 6. Complete the table of values for x = −2, 1 and 4.", "a": "8, 5, 2"},
           {"q": "Is (−3, −4) on the line y = 2x + 2? Explain.", "a": "Yes: 2 × −3 + 2 = −4"}],
 "plenary": {"q": "How does a rule connecting x and y become a graph, and how can you read the rule back from the line?",
   "follow": "Next lesson: linear graphs, and how to tell a straight-line relationship from one that isn't.",
   "graph": LINE(2, 1, pts=(-2, 0, 2)),
   "notes": "Table of values, plot, rule the line. Back again: read points, compare y with x, check one more."},
}
save(Ld, "u4-l5")
