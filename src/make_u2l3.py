# Builds u2-l1.json: Year 8 Unit 2 Lesson 3, Perimeter equations
import sys; sys.path.insert(0, "/home/claude/web/u2lib")
from common import *
from kw import KW

A1, A2, A3, A4 = "accent1", "accent2", "accent3", "accent4"
def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def bar(k, x, c, total):
    """A bar model of k lots of x plus c, under a bar of the total."""
    segs = [(x, "x", A1)] * k + ([(c, str(c), A4)] if c else [])
    return bmod([("", segs)], top=str(total))


# L.O.1 solve two-step equations by balancing, shown on a bar model and in algebra
# L.O.2 form an equation from a perimeter and solve it by balancing

def rect(Lt, Wt, w=6, h=3.2):
    return poly([[0, 0], [w, 0], [w, h], [0, h]], sides=[{"i": 0, "t": Lt}, {"i": 1, "t": Wt}, {"i": 2, "t": Lt}, {"i": 3, "t": Wt}])
def isos(sideT, baseT):
    return poly([[0, 0], [5, 0], [2.5, 4.2]], sides=[{"i": 0, "t": baseT}, {"i": 1, "t": sideT}, {"i": 2, "t": sideT}])

# checks
for x, k, c, T in [(7, 3, 5, 26), (8, 4, 9, 41), (9, 2, 6, 24), (8, 4, 3, 35), (6, 3, 5, 23), (8, 2, 9, 25), (7, 3, 5, 26)]: assert k * x + c == T
assert 5 * 7 - 8 == 27 and 2 * 11 - 13 == 9 and 5 * 4 + 20 == 40 and 7 + 11 + 15 + 19 == 52 and 7 / 20 == 0.35 and (4 + 9) + (9 + 6) == 28
assert 4 * 7 + 7 == 35 and 6 * 7 - 5 == 37 and 7 * 6 + 4 == 46 and 5 * 7 + 4 == 39 and 5 * 8.6 == 43
# LO1 activity
assert 2 * 9 + 6 == 24 and 17 + 13 == 30 and 3 * 9 == 27 and 2 * 6 + 5 == 17 and 4 * 9 + 9 == 45 and 5 * 8 - 7 == 33 and 7 + 3 * 12 == 43 and 8 * 9 - 15 == 57 and 3 * 13 + 11 == 50
assert 3 * 5 + 4.5 == 19.5 and 2 * (8 + 7) == 30 and 6 * 9 - 8 == 46 and 28 / 4 + 3 == 10 and 5 * -2 + 12 == 2
# LO2
assert 4 * 7 + 8 == 36 and 6 * 9 + 12 == 66 and 5 * 8 + 3 == 43 and 9 * 5 - 6 == 39 and 4 * (2 * 5 + 1) == 44 and 5 * (3 * 6 - 4) == 70
assert 3 * 6 + 15 == 33 and 3 * 6 + 5 != 33 and 2 * 7 + 16 == 30 and (7 + 5) * 2 + 3 * 2 == 30
assert 4 * 6 + 4 == 28 and 4 * 9 == 36 and 3 * (8 + 2) == 30 and 2 * (2 * 6) + 10 == 34 and 4 * 8 + 12 == 44 and 2 * (9 + 4) + 9 == 35
assert 4 * (3 * 5 - 2) == 52 and 6 * (2 * 4 + 3) == 66 and 2 * (2 * 6 + 1) + 2 * (6 + 2) == 42 and 2 * 6 + 1 == 13
assert 2 * (2 * 7 + 3) + 2 * 7 == 48 and 8 + 11 + 15 == 34 and 2 * (4 + 5) + 6 == 24 and 5 * (2 * 5 + 3) == 10 * 5 + 15 and 2 * (6 + 4) + 2 * (6 - 1) == 30 and 10 * 5 == 50
assert 4 * 9 == 36 and 9 * 18 == 162 and 4 * 5 + 4 == 24 and 2 * 11 + 2 == 24 and 2 * 10 + 4 == 24
assert 2 * 6 + 7 == 19 and 3 * 7 + 4 == 25 and 4 * 8 - 3 == 29 and 5 * 6 - 6 == 24 and 4 * 12 == 48 and 5 * 9 == 45 and 4 * 5 + 6 == 26 and 4 * 4 + 2 == 18
assert 7 + 6 * 7 == 49 and 11 + 4 * 7 == 39 and 9 * 6 - 14 == 40 and 7 * 9 - 12 == 51 and 7 * 7 + 2 == 51 and 5 * 6 + 5 == 35 and 6 * (5 + 4) == 54 and 4 * (2 * 6 - 3) == 36
assert 2 * (2 * 4 + 3) + 2 * (4 + 1) == 32 and 2 * (3 * 6 - 1) + 2 * (6 + 2) == 50 and 3 * 6 - 1 == 17
assert 3 * (7 + 4) == 33 and 5 * (9 - 2) == 35 and 12 - 2 * 4 == 4 and 20 - 3 * 5 == 5 and 4 * 8 + 8 == 40 and 8 * 12 == 96 and 6 * 9 - 4 == 50 and 9 * 16 == 144
assert 6 + 12 + 18 == 4 * 9 and 2 * (2 * 2 + 3) + 2 * 2 == 3 * (2 + 4) and 10 * 5 == 50 and 5 * 20 == 100 and 8 * 8 == 64 and 8 * 24 == 192
assert 6 * 7 + 5 == 47 and 4 * 6 + 10 == 34 and 4 * 10 - 9 == 31 and 3 * 7 + 6 == 27 and 3 * 7 + 5 == 26

Ld = {
 "id": "U2-L3", "unit": "Year 8 · Forming and solving equations", "title": "Perimeter equations",
 "objectives": [
  {"n": "1", "short": "Balancing", "head": "Solving by balancing",
   "text": "I can solve a two-step equation by doing the same to both sides, on a bar model and in algebra.",
   "pos": "Understand the role of equality in balancing methods of solution; be able to solve two-step linear equations; be able to represent algebraic balancing methods of solution abstractly and pictorially", "cycle": "Part 1"},
  {"n": "2", "short": "Perimeter", "head": "Perimeter equations",
   "text": "I can write an equation for the perimeter of a shape and solve it to find a missing length.",
   "pos": "Experience connecting pictorial and algebraic representations; experience manipulating equations abstractly and pictorially", "cycle": "Part 2"}],
 "timing": TIMING("solving by balancing", "perimeter equations"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Inverse operations", "remind": "+ undoes −, and ÷ undoes ×.", "eg": "3x = 21, so x = 21 ÷ 3 = 7"},
  {"title": "Perimeter", "remind": "Add the lengths of all the sides.", "eg": "A 5 cm by 3 cm rectangle: 5 + 3 + 5 + 3 = 16 cm"},
  {"title": "Collecting like terms", "remind": "Add the x terms together and the numbers together.", "eg": "x + 4 + x + x + 4 + x = 4x + 8"}],
 "explore": {"title": "balancing scales",
  "intro": "A guided investigation, then free play. An equation sits on a balance. Do the same thing to both sides to get x on its own, and watch the scales stay level.",
  "prompts": ["What happens if you only change one side?", "Which step do you do first, and why?", "How does each step look on the bar model?", "How many moves does the shortest solution take?"]},
 "keywords": [KW["balance"], KW["inverse operation"], KW["perimeter"], KW["bar model"], KW["solution"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L2 Equations and identities", "q": "Complete the identity: 5(x + 4) ≡ 5x + □.", "a": "20"},
  {"tag": "LAST WEEK · Y8 U1 L7 Generalising linear sequences", "q": "Find the nth term of 7, 11, 15, 19, …", "a": "4n + 3"},
  {"tag": "LAST MONTH · Y7 U17 L3 Converting fractions and percentages", "q": "Write 7/20 as a percentage.", "a": "35%"},
  {"tag": "LAST YEAR · Y7 U2 L7 Number pyramids", "q": "Each brick is the sum of the two bricks below it. The bottom row is 4, 9, 6. What is the top brick?", "a": "28"}],
 "cycles": [
  {"short": "Balancing", "title": "Solving by balancing", "los": "Objective 1", "sectionAnim": "bal",
   "concept": {"title": "Keep it balanced",
    "points": ["An equation is like a balance: both sides have the same value.",
               "Do the same to both sides and it stays balanced. Take 5 from both sides of 3x + 5 = 26: 3x = 21.",
               "Then divide both sides by 3: x = 7. Each step can be shown on a bar model and written in algebra."],
    "key": "Do the same to both sides",
    "graph": bar(3, 7, 5, 26),
    "notes": "Check: 3 × 7 + 5 = 26 ✓"},
   "pairs": [
    {"change": "subtracting from both sides.",
     "method": {"title": "Balancing", "steps": [["Take the number away from both sides.", "3x + 5 − 5 = 26 − 5"], ["Simplify both sides.", "3x = 21"], ["Divide both sides by the coefficient.", "x = 7"]]},
     "ido": {"q": "Solve 3x + 5 = 26 by balancing.", "steps": ["3x + 5 − 5 = 26 − 5", "3x = 21", "3x ÷ 3 = 21 ÷ 3, so x = 7"], "graph": bar(3, 7, 5, 26)},
     "wedo": {"q": "Solve 4y + 9 = 41 by balancing.", "steps": ["4y + 9 − 9 = 41 − 9", "4y = 32", "y = 8"]}},
    {"change": "adding to both sides.",
     "method": {"title": "Balancing a subtraction", "steps": [["Add the number to both sides.", "5x − 8 + 8 = 27 + 8"], ["Simplify both sides.", "5x = 35"], ["Divide both sides by the coefficient.", "x = 7"]]},
     "ido": {"q": "Solve 5x − 8 = 27 by balancing.", "steps": ["5x − 8 + 8 = 27 + 8", "5x = 35", "x = 7"]},
     "wedo": {"q": "Solve 2w − 13 = 9 by balancing.", "steps": ["2w − 13 + 13 = 9 + 13", "2w = 22", "w = 11"]}},
    {"change": "reading a bar model.",
     "method": {"title": "From bar model to equation", "steps": [["Write what the bar shows.", "2x + 6 = 24"], ["Remove the 6 from both.", "2x = 18"], ["Share between the x's.", "x = 9"]]},
     "ido": {"q": "Write and solve the equation shown by the bar model.", "steps": ["2x + 6 = 24", "2x = 18", "x = 9"], "graph": bar(2, 9, 6, 24)},
     "wedo": {"q": "A bar model shows four x's and a 3, making 35 altogether. Write and solve the equation.", "steps": ["4x + 3 = 35", "4x = 32", "x = 8"]}}],
   "cloze": {"text": "An equation stays {balanced} if you do the same to both sides. Undo the + or − first, using the {inverse} operation, then {divide} by the coefficient.",
             "extra": ["multiply", "expression", "identity"]},
   "mcqs": [
    {"q": "To solve 4x + 7 = 31, what should you do to both sides first?", "opts": ["Subtract 7", "Divide by 4", "Add 7", "Subtract 4"], "ans": "A",
     "why": ["✓ Undo the + 7 first", "Possible, but it makes fractions: 7 ÷ 4", "That gives 4x + 14 = 38", "4 multiplies x: it is not added"], "notes": ""},
    {"q": "Solve 6x − 5 = 37.", "opts": ["7", "42", "32", "6"], "ans": "A",
     "why": ["✓ Add 5: 6x = 42, then divide by 6", "Found 6x, not x", "Subtracted 5 instead of adding", "Gave the coefficient"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "Solve 5x + 4 = 39.",
     "lines": ["5x + 4 = 39", "5x = 43", "x = 8.6"], "wrong": 1,
     "why": "To undo + 4, subtract 4 from both sides. Kai added 4.",
     "fix": ["5x = 35", "x = 7"],
     "graph": bar(5, 7, 4, 39), "notes": "Check: 5 × 7 + 4 = 39 ✓"}],
   "activity": {"title": "Solving by balancing", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. It shows 2x + 6 = 24. Take 6 from both sides: 2x = □.", "a": "18"},
       {"q": "2x = 18. Divide both sides by 2: what is x?", "a": "9"},
       {"q": "Solve x + 13 = 30 by taking 13 from both sides.", "a": "17"},
       {"q": "Solve 3x = 27 by dividing both sides by 3.", "a": "9"},
       {"q": "Solve 2x + 5 = 17.", "a": "6"}],
     "yellow": [
       {"q": "Solve 4x + 9 = 45.", "a": "9"},
       {"q": "Solve 5x − 7 = 33.", "a": "8"},
       {"q": "Solve 7 + 3x = 43.", "a": "12"},
       {"q": "Solve 8x − 15 = 57.", "a": "9"},
       {"q": "A bar model shows three x's and an 11, making 50 altogether. Write and solve the equation.", "a": "3x + 11 = 50, x = 13"}],
     "red": [
       {"q": "Solve 3x + 4.5 = 19.5.", "a": "5"},
       {"q": "Solve 2(x + 7) = 30 by dividing both sides by 2 first.", "a": "8"},
       {"q": "Solve 46 = 6x − 8.", "a": "9"},
       {"q": "Solve x ÷ 4 + 3 = 10.", "a": "28"},
       {"q": "Solve 5x + 12 = 2.", "a": "−2"}]},
    "graph": {"tier": "green", **bar(2, 9, 6, 24)}},
   "hinge": {"q": "Solve 7x + 4 = 46.", "opts": ["6", "42", "50", "7"], "ans": "A", "fs": "30",
    "why": ["✓ 7x = 42, so x = 6", "Found 7x, not x", "Added 4 instead of subtracting", "Gave the coefficient"], "notes": ""}},
  {"short": "Perimeter", "title": "Perimeter equations", "los": "Objective 2", "sectionAnim": "per",
   "concept": {"title": "A perimeter makes an equation",
    "points": ["This rectangle is (x + 4) cm long and x cm wide. Its perimeter is x + 4 + x + x + 4 + x, which simplifies to 4x + 8.",
               "If the perimeter is 36 cm, then 4x + 8 = 36.",
               "Balance: 4x = 28, so x = 7. The sides are 11 cm and 7 cm."],
    "key": "Add the sides, simplify, set equal to the perimeter, balance",
    "graph": rect("x + 4", "x"),
    "notes": "Check: 11 + 7 + 11 + 7 = 36 ✓"},
   "pairs": [
    {"change": "a rectangle.",
     "method": {"title": "Forming a perimeter equation", "steps": [["Add all the sides.", "x + 4 + x + x + 4 + x"], ["Simplify, and set it equal to the perimeter.", "4x + 8 = 36"], ["Balance to solve.", "4x = 28, so x = 7"]]},
     "ido": {"q": "A rectangle is (x + 4) cm long and x cm wide. Its perimeter is 36 cm. Find x.", "steps": ["x + 4 + x + x + 4 + x = 36", "4x + 8 = 36", "4x = 28, so x = 7"], "graph": rect("x + 4", "x")},
     "wedo": {"q": "A rectangle is (y + 6) cm long and 2y cm wide. Its perimeter is 66 cm. Find y.", "steps": ["y + 6 + 2y + y + 6 + 2y = 66", "6y + 12 = 66", "6y = 54, so y = 9"]}},
    {"change": "a triangle.",
     "method": {"title": "Triangles", "steps": [["Add the three sides.", "2x + 2x + x + 3"], ["Simplify, and set it equal to the perimeter.", "5x + 3 = 43"], ["Balance to solve.", "5x = 40, so x = 8"]]},
     "ido": {"q": "An isosceles triangle has two sides of 2x cm and a base of (x + 3) cm. Its perimeter is 43 cm. Find x.", "steps": ["2x + 2x + x + 3 = 43", "5x + 3 = 43", "5x = 40, so x = 8"], "graph": isos("2x", "x + 3")},
     "wedo": {"q": "An equilateral triangle has sides of (3y − 2) cm. Its perimeter is 39 cm. Find y.", "steps": ["3y − 2 + 3y − 2 + 3y − 2 = 39", "9y − 6 = 39", "9y = 45, so y = 5"]}},
    {"change": "dividing first.",
     "method": {"title": "Equal sides: divide first", "steps": [["One side is the perimeter shared by the number of sides.", "2x + 1 = 44 ÷ 4 = 11"], ["Balance.", "2x = 10"], ["Solve.", "x = 5"]]},
     "ido": {"q": "A square has sides of (2x + 1) cm. Its perimeter is 44 cm. Find x.", "steps": ["2x + 1 = 11", "2x = 10", "x = 5"]},
     "wedo": {"q": "A regular pentagon has sides of (3y − 4) cm. Its perimeter is 70 cm. Find y.", "steps": ["3y − 4 = 70 ÷ 5 = 14", "3y = 18", "y = 6"]}}],
   "cloze": {"text": "The {perimeter} is the total of all the sides. Add the sides, simplify, set it equal to the total, then {balance} to find the {unknown}.",
             "extra": ["area", "identity", "coefficient"]},
   "mcqs": [
    {"q": "A rectangle is (x + 3) cm by x cm. What is its perimeter?", "opts": ["4x + 6", "2x + 3", "4x + 3", "x² + 3x"], "ans": "A",
     "why": ["✓ x + 3 + x + x + 3 + x", "Added only two sides", "Forgot the second 3", "That is the area"], "notes": ""},
    {"q": "An equilateral triangle has sides of (x + 5) cm and a perimeter of 33 cm. Find x.", "opts": ["6", "28", "11", "9.3"], "ans": "A",
     "why": ["✓ x + 5 = 33 ÷ 3 = 11, so x = 6", "Took 5 from 33 and stopped", "Found the side, not x", "Used 3x + 5 = 33"], "notes": ""}],
   "miscons": [
    {"who": "Ola", "task": "A rectangle is (x + 5) cm long and 3 cm wide. Its perimeter is 30 cm. Find x.",
     "lines": ["x + 5 + 3 = 30", "x + 8 = 30", "x = 22"], "wrong": 0,
     "why": "That is only two of the four sides. The perimeter adds both lengths and both widths.",
     "fix": ["x + 5 + 3 + x + 5 + 3 = 30", "2x + 16 = 30", "x = 7"],
     "graph": rect("x + 5", "3"), "notes": "Check: the sides are 12 cm and 3 cm, and 12 + 3 + 12 + 3 = 30 ✓"}],
   "activity": {"title": "Perimeter equations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Simplify the perimeter: x + 2 + x + x + 2 + x ≡ □x + 4.", "a": "4"},
       {"q": "The rectangle's perimeter is 28 cm, so 4x + 4 = 28. Find x.", "a": "6"},
       {"q": "A square has sides of x cm. Its perimeter is 36 cm. Find x.", "a": "9"},
       {"q": "An equilateral triangle has sides of (x + 2) cm. Its perimeter is 30 cm. Find x.", "a": "8"},
       {"q": "A rectangle is 2x cm long and 5 cm wide. Its perimeter is 34 cm. Find x.", "a": "6"}],
     "yellow": [
       {"q": "A rectangle is (x + 6) cm long and x cm wide. Its perimeter is 44 cm. Find x.", "a": "8"},
       {"q": "An isosceles triangle has two sides of (x + 4) cm and a base of x cm. Its perimeter is 35 cm. Find x.", "a": "9"},
       {"q": "A square has sides of (3x − 2) cm. Its perimeter is 52 cm. Find x.", "a": "5"},
       {"q": "A regular hexagon has sides of (2x + 3) cm. Its perimeter is 66 cm. Find x.", "a": "4"},
       {"q": "A rectangle is (2x + 1) cm long and (x + 2) cm wide. Its perimeter is 42 cm. Find x, then the length.", "a": "x = 6, length 13 cm"}],
     "red": [
       {"q": "A rectangle's length is 3 cm more than twice its width, w cm. Its perimeter is 48 cm. Find w.", "a": "7"},
       {"q": "A triangle has sides of x cm, (x + 3) cm and (2x − 1) cm. Its perimeter is 34 cm. Find x, then the longest side.", "a": "x = 8, longest side 15 cm"},
       {"q": "A rectangle (x + 5) cm by 3 cm has the same perimeter as a square with 6 cm sides. Find x.", "a": "4"},
       {"q": "A regular pentagon has a perimeter of (10x + 15) cm. One side is 13 cm. Find x.", "a": "5"},
       {"q": "A rectangle is (x + 4) cm by (x − 1) cm. Its perimeter is 30 cm. Find x, then its area.", "a": "x = 6, area 50 cm²"}]},
    "graph": {"tier": "green", **rect("x + 2", "x")}},
   "problem": {"title": "Fencing a garden",
    "context": "Ade's rectangular garden is twice as long as it is wide. One long side is against a wall, so it needs no fence. The other three sides use 36 metres of fence.",
    "question": "Let the width be w metres. (a) The fence is □w metres long. What goes in the box? (b) Find the width. (c) Find the area of the garden.",
    "think": ["The sides are w, 2w and w (the other 2w is the wall).", "w + 2w + w = 36.", "Area = length × width."],
    "graph": poly([[0, 0], [7, 0], [7, 3.5], [0, 3.5]], sides=[{"i": 0, "t": "2w (wall)"}, {"i": 1, "t": "w"}, {"i": 2, "t": "2w"}, {"i": 3, "t": "w"}]),
    "answer": ["(a) w + 2w + w ≡ 4w, so the box is 4.", "(b) 4w = 36, so w = 9: the garden is 9 metres wide and 18 metres long.", "(c) Area = 18 × 9 = 162 m²."],
    "notes": "Extension: with the same 36 metres of fence, what width gives the biggest area if the length need not be twice the width?"},
   "hinge": {"q": "A rectangle is (x + 2) cm by x cm. Its perimeter is 24 cm. Find x.", "opts": ["5", "11", "22", "10"], "ans": "A", "fs": "30",
    "why": ["✓ 4x + 4 = 24, so 4x = 20", "Added only two sides: 2x + 2 = 24", "Took 2 from 24", "Used 2x + 4 = 24"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Solve 2x + 7 = 19 by balancing.", "x = 6",
        ["2x + 7 − 7 = 19 − 7", "2x = 12", "x = 6"],
        tw("Solve 3x + 4 = 25 by balancing.", "x = 7", ["3x + 4 − 4 = 25 − 4", "3x = 21", "x = 7"])),
   item("LO1", "Solve 4x − 3 = 29 by balancing.", "x = 8",
        ["4x − 3 + 3 = 29 + 3", "4x = 32", "x = 8"],
        tw("Solve 5x − 6 = 24 by balancing.", "x = 6", ["5x − 6 + 6 = 24 + 6", "5x = 30", "x = 6"])),
   item("LO1", "Write and solve the equation shown by the bar model.", "3x + 5 = 23, x = 6",
        ["3x + 5 = 23", "3x = 18", "x = 6"],
        tw("A bar model shows two x's and a 9, making 25 altogether. Write and solve the equation.", "2x + 9 = 25, x = 8", ["2x + 9 = 25", "2x = 16", "x = 8"]), graph=bar(3, 6, 5, 23)),
   item("LO2", "A square has sides of x cm. Its perimeter is 48 cm. Find x.", "x = 12",
        ["4x = 48", "x = 48 ÷ 4", "x = 12"],
        tw("A regular pentagon has sides of x cm. Its perimeter is 45 cm. Find x.", "x = 9", ["5x = 45", "x = 45 ÷ 5", "x = 9"])),
   item("LO2", "A rectangle is (x + 3) cm long and x cm wide. Its perimeter is 26 cm. Find x.", "x = 5",
        ["x + 3 + x + x + 3 + x = 26", "4x + 6 = 26", "4x = 20, x = 5"],
        tw("A rectangle is (x + 1) cm long and x cm wide. Its perimeter is 18 cm. Find x.", "x = 4", ["4x + 2 = 18", "4x = 16", "x = 4"]))],
  "silver": [
   item("LO1", "Solve 7 + 6x = 49.", "x = 7",
        ["6x = 49 − 7 = 42", "6x ÷ 6 = 42 ÷ 6", "x = 7"],
        tw("Solve 11 + 4x = 39.", "x = 7", ["4x = 28", "x = 28 ÷ 4", "x = 7"])),
   item("LO1", "Solve 9x − 14 = 40.", "x = 6",
        ["9x = 40 + 14 = 54", "x = 54 ÷ 9", "x = 6"],
        tw("Solve 7x − 12 = 51.", "x = 9", ["7x = 63", "x = 63 ÷ 7", "x = 9"])),
   item("LO2", "An isosceles triangle has two sides of 3x cm and a base of (x + 2) cm. Its perimeter is 51 cm. Find x.", "x = 7",
        ["3x + 3x + x + 2 = 51", "7x + 2 = 51", "7x = 49, x = 7"],
        tw("An isosceles triangle has two sides of 2x cm and a base of (x + 5) cm. Its perimeter is 35 cm. Find x.", "x = 6", ["5x + 5 = 35", "5x = 30", "x = 6"])),
   item("LO2", "A regular hexagon has sides of (x + 4) cm. Its perimeter is 54 cm. Find x.", "x = 5",
        ["x + 4 = 54 ÷ 6 = 9", "x = 9 − 4", "x = 5"],
        tw("A square has sides of (2x − 3) cm. Its perimeter is 36 cm. Find x.", "x = 6", ["2x − 3 = 9", "2x = 12", "x = 6"])),
   item("LO2", "A rectangle is (2x + 3) cm long and (x + 1) cm wide. Its perimeter is 32 cm. Find the length.", "11 cm",
        ["2(2x + 3) + 2(x + 1) = 32", "6x + 8 = 32, x = 4", "Length: 2 × 4 + 3 = 11 cm"],
        tw("A rectangle is (3x − 1) cm long and (x + 2) cm wide. Its perimeter is 50 cm. Find the length.", "17 cm", ["8x + 2 = 50", "x = 6", "Length: 3 × 6 − 1 = 17 cm"]))],
  "gold": [
   item("LO1", "Solve 3(x + 4) = 33 by dividing both sides by 3 first.", "x = 7",
        ["x + 4 = 11", "x = 11 − 4", "x = 7"],
        tw("Solve 5(x − 2) = 35 by dividing both sides by 5 first.", "x = 9", ["x − 2 = 7", "x = 7 + 2", "x = 9"])),
   item("LO1", "Solve 12 − 2x = 4.", "x = 4",
        ["Add 2x to both sides: 12 = 4 + 2x", "Take 4 from both sides: 8 = 2x", "x = 4"],
        tw("Solve 20 − 3x = 5.", "x = 5", ["20 = 5 + 3x", "15 = 3x", "x = 5"])),
   item("LO2", "A rectangle's length is 4 cm more than its width. Its perimeter is 40 cm. Find its area.", "96 cm²",
        ["Width w, length w + 4: 4w + 8 = 40", "w = 8, length 12", "Area = 12 × 8 = 96 cm²"],
        tw("A rectangle's length is 2 cm less than twice its width. Its perimeter is 50 cm. Find its area.", "144 cm²", ["6w − 4 = 50", "w = 9, length 16", "Area = 144 cm²"])),
   item("LO2", "A triangle has sides of x cm, 2x cm and (2x + 6) cm. A square has sides of (x + 3) cm. They have the same perimeter. Find x.", "x = 6",
        ["Triangle: 5x + 6. Square: 4x + 12", "5x + 6 = 4x + 12", "x = 6"],
        tw("A rectangle is (2x + 3) cm by x cm. An equilateral triangle has sides of (x + 4) cm. They have the same perimeter. Find x.", "x = 2", ["6x + 6 = 3x + 12", "3x = 6", "x = 2"])),
   item("LO2", "A rectangle's perimeter is 50 cm. Its length is 4 times its width. Find its area.", "100 cm²",
        ["w + 4w + w + 4w = 50", "10w = 50, w = 5", "Area = 20 × 5 = 100 cm²"],
        tw("A rectangle's perimeter is 64 cm. Its length is 3 times its width. Find its area.", "192 cm²", ["8w = 64", "w = 8, length 24", "Area = 192 cm²"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 6x + 5 = 47 by balancing.", "a": "x = 7"},
           {"q": "A rectangle is (x + 5) cm long and x cm wide. Its perimeter is 34 cm. Find x.", "a": "x = 6"}],
 "exitB": [{"q": "Solve 4x − 9 = 31 by balancing.", "a": "x = 10"},
           {"q": "An isosceles triangle has two sides of (x + 3) cm and a base of x cm. Its perimeter is 27 cm. Find x.", "a": "x = 7"}],
 "plenary": {"q": "Why does doing the same to both sides keep an equation true?",
   "follow": "Next lesson: bar modelling.",
   "graph": bar(3, 7, 5, 26),
   "notes": "Both sides start equal. Taking the same amount from equal amounts, or sharing equal amounts into the same number of parts, leaves them equal."},
}
save(Ld, "u2-l3")
