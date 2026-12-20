# Builds u2-l1.json: Year 8 Unit 2 Lesson 5, Equating linear expressions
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


# L.O.1 solve equations with x on both sides: take the smaller x term from both sides (bar models and balancing)
# L.O.2 equate two expressions in shapes (opposite sides, equal sides, equal perimeters) and solve

def two(a, b, c, d, X, la=None, lb=None):
    """Two equal bars for ax + b = cx + d, drawn to scale with x = X."""
    def row(k, n, lab):
        segs = [(X, "x", A1)] * k + ([(n, str(n), A4)] if n > 0 else [])
        return (lab, segs)
    return bmod([row(a, b, la or EX(a, b)), row(c, d, lb or EX(c, d))])
def EX(a, b):
    t = "x" if a == 1 else f"{a}x"
    return t if not b else f"{t} {'+' if b > 0 else '−'} {abs(b)}"
def rect2(top, bottom, side, w=6, h=3.2):
    return poly([[0, 0], [w, 0], [w, h], [0, h]], sides=[{"i": 0, "t": bottom}, {"i": 1, "t": side}, {"i": 2, "t": top}, {"i": 3, "t": side}])
def tri3(a, b, c):
    return poly([[0, 0], [5, 0], [2.5, 4.33]], sides=[{"i": 0, "t": a}, {"i": 1, "t": b}, {"i": 2, "t": c}])

# checks: LO1
for a, b, c, d, X in [(5, 3, 2, 15, 4), (7, 2, 3, 26, 6), (6, -4, 2, 20, 6), (5, -9, 3, 7, 8), (2, 19, 5, 4, 5), (3, 30, 7, 2, 7), (4, 5, 1, 20, 5), (6, 1, 2, 17, 4), (7, 2, 3, 18, 4),
                      (4, 2, 1, 11, 3), (5, 1, 2, 13, 4), (3, 4, 1, 10, 3), (6, 5, 2, 29, 6), (5, -3, 2, 12, 5), (7, -8, 4, 13, 7), (2, 25, 5, 7, 6), (9, -12, 5, 8, 5), (4, 7, 7, -8, 5), (5, 2, 2, -7, -3),
                      (5, 4, 2, 19, 5), (4, 3, 1, 15, 4), (5, 2, 2, 14, 4), (6, -1, 2, 11, 3), (5, -4, 3, 10, 7), (3, 8, 5, 2, 3), (2, 9, 4, 1, 4), (3, 20, 7, 4, 4), (2, 18, 5, 3, 5), (8, -7, 3, 18, 5), (9, -10, 4, 15, 5),
                      (5, 3, 2, 18, 5), (6, 1, 2, 25, 6), (4, 1, 2, 17, 8)]:
    assert a * X + b == c * X + d, (a, b, c, d, X)
assert 3 * (4 + 4) == 4 + 20 and 2.5 * 4 + 3 == 4 + 9 and 4 * 4 + 1 == 2 * 4 + 9 == 17 and 3 * 8 == 24 and 5 * 6 - 3 == 27
assert 4 * (4 + 3) == 2 * (4 + 10) and 5 * (10 - 1) == 3 * (10 + 5) and 7 - 2 * 5 == 5 - 8 and 20 - 3 * 5 == 2 * 5 - 5
# do now
assert 4 * 8 == 32 and 3 * 8 == 24 and 3 * 5 - 2 * 4 == 7 and 0.5 * 18 == 9 and len([d for d in range(1, 37) if 36 % d == 0]) == 9
# LO2
assert 3 * 4 + 1 == 4 + 9 == 13 and 5 * 5 - 2 == 2 * 5 + 13 == 23 and 2 * 4 + 5 == 4 * 4 - 3 == 4 + 9 == 13 and 3 * 5 + 1 == 5 * 5 - 9 == 5 + 11 == 16
assert 4 * (4 + 3) == 2 * (4 + 8) + 2 * 2 and 3 * (2 * 5 + 2) == 4 * (5 + 4) and 3 * 5 - 2 == 5 + 8 == 13
assert 2 * 4 + 3 == 4 + 7 and 3 * 5 == 5 + 10 and 2 * 6 == 6 + 6 and 4 * 3 == 3 + 9 and 5 * 5 - 4 == 3 * 5 + 6 and 4 * 4 + 1 == 2 * 4 + 9 == 17
assert 2 * 3 + 7 == 5 * 3 - 2 == 3 + 10 and 4 * (2 + 5) == 2 * (2 + 9) + 2 * 3 and 6 * 8 == 4 * (8 + 4)
assert 3 * 4 - 1 == 4 + 7 == 11 and 11 + 11 + 4 == 26 and 2 * (2 * 4 + 1) + 2 * (4 + 3) == 4 * (4 + 4) and 5 * (16 + 2) == 6 * (16 - 1) and 3 * 7 - 5 == 2 * (7 + 1) and 4 * (2 * 10 + 1) == 3 * (3 * 10 - 2) == 84
assert 4 * (9 + 6) == 2 * (2 * 9 + 3) + 2 * 9 == 60 and 4 * 4 - 1 == 2 * 4 + 7 == 15 and 5 * 4 - 3 == 2 * 4 + 9 == 17 and 4 * 4 + 8 == 3 * 4 + 12
assert 3 * 4 + 2 == 4 + 10 and 4 * 5 - 3 == 2 * 5 + 7 and 2 * 5 + 1 == 5 + 6 == 11 and 3 * 6 - 4 == 6 + 8 == 14 and 4 * (6 + 6) == 2 * (3 * 6 + 1) + 10 and 4 * (7 + 2) == 3 * (7 + 5)
assert 4 * 4 - 5 == 2 * 4 + 3 == 11 and 11 + 11 + 6 == 28 and 5 * 4 - 7 == 3 * 4 + 1 == 13 and 13 + 13 + 4 == 30 and 4 * 6 - 3 == 3 * (6 + 1) and 5 * 4 - 2 == 2 * (4 + 5)
assert 6 * (9 + 1) == 5 * (9 + 3) == 60 and 4 * (10 + 5) == 5 * (10 + 2) == 60 and 2 * (5 + 7) + 2 * (5 + 1) == 4 * (2 * 5 - 1) and 9 * 9 == 81 and 2 * (2 * 6 + 4) + 2 * 6 == 4 * (6 + 5) and 11 * 11 == 121
assert 4 * 5 - 2 == 5 + 13 and 3 * 5 - 1 == 5 + 9 and 2 * (2 * 4 + 1) + 2 * (4 + 3) == 4 * 4 + 16 == 32
for x in (1, 5, 9): assert 4 * (x + 3) == 2 * (x + 5) + 2 * (x + 1) and 4 * (x + 2) != 2 * (x + 4) + 2 * (x + 1)

Ld = {
 "id": "U2-L5", "unit": "Year 8 · Forming and solving equations", "title": "Equating linear expressions",
 "objectives": [
  {"n": "1", "short": "Both sides", "head": "Unknowns on both sides",
   "text": "I can solve an equation with x on both sides by taking the same number of x's from both sides.",
   "pos": "Be able to use bar models to support balancing methods of solution for linear equations with unknowns on both sides; understand equating algebraic expressions", "cycle": "Part 1"},
  {"n": "2", "short": "Shapes", "head": "Equating expressions in shapes",
   "text": "I can set two expressions equal, such as two equal sides or two equal perimeters, and solve the equation.",
   "pos": "Be able to equate two expressions to form and solve a linear equation; experience representing perimeter algebraically and reasoning algebraically in a geometric context", "cycle": "Part 2"}],
 "timing": TIMING("unknowns on both sides", "equating expressions in shapes"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Two-step equations", "remind": "Undo the + or − first, then divide.", "eg": "3x + 3 = 15, so x = 4"},
  {"title": "Balancing", "remind": "Do the same to both sides.", "eg": "3x + 3 − 3 = 15 − 3"},
  {"title": "Perimeter", "remind": "Add all the sides.", "eg": "A square with sides x + 3 has perimeter 4x + 12"}],
 "explore": {"title": "x on both sides",
  "intro": "A guided investigation, then free play. Both sides of the equation are drawn as bars of the same length. Take the same thing from both bars until x is on its own.",
  "prompts": ["Why must the two bars always be the same length?", "Which x term should you remove first?", "What happens if you take x's from one side only?", "Can you solve it in three moves?"]},
 "keywords": [KW["equation"], KW["unknown"], KW["balance"], KW["expression"], KW["perimeter"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L4 Bar modelling", "q": "Ana has 3 times as many stickers as Bo. Together they have 32. How many does Ana have?", "a": "24"},
  {"tag": "LAST WEEK · Y8 U2 L1 Expressions and equations", "q": "Work out 3m − 2n when m = 5 and n = 4.", "a": "7"},
  {"tag": "LAST MONTH · Y7 U17 L5 Percentage comparison", "q": "18% of 50 is the same as 50% of 18. Use this to work out 18% of 50.", "a": "9"},
  {"tag": "LAST YEAR · Y7 U3 L1 Factors, primes and squares", "q": "How many factors does 36 have?", "a": "9 (1, 2, 3, 4, 6, 9, 12, 18, 36)"}],
 "cycles": [
  {"short": "Both sides", "title": "Unknowns on both sides", "los": "Objective 1", "sectionAnim": "both",
   "concept": {"title": "Take the same x's from both sides",
    "points": ["In 5x + 3 = 2x + 15, x is on both sides. Draw each side as a bar: the two bars are the same length.",
               "Both bars contain 2x. Take 2x from both sides: 3x + 3 = 15.",
               "Now it is a two-step equation: 3x = 12, so x = 4."],
    "key": "Take the smaller x term from both sides",
    "graph": two(5, 3, 2, 15, 4),
    "notes": "Check: 5 × 4 + 3 = 23 and 2 × 4 + 15 = 23 ✓"},
   "pairs": [
    {"change": "removing x's.",
     "method": {"title": "x on both sides", "steps": [["Take the smaller x term from both sides.", "3x + 3 = 15"], ["Undo the + or −.", "3x = 12"], ["Divide.", "x = 4"]]},
     "ido": {"q": "Solve 5x + 3 = 2x + 15.", "steps": ["Take 2x from both sides: 3x + 3 = 15", "3x = 12", "x = 4"], "graph": two(5, 3, 2, 15, 4)},
     "wedo": {"q": "Solve 7y + 2 = 3y + 26.", "steps": ["Take 3y from both sides: 4y + 2 = 26", "4y = 24", "y = 6"]}},
    {"change": "a subtraction.",
     "method": {"title": "With a subtraction", "steps": [["Take the smaller x term from both sides.", "4x − 4 = 20"], ["Add to both sides.", "4x = 24"], ["Divide.", "x = 6"]]},
     "ido": {"q": "Solve 6x − 4 = 2x + 20.", "steps": ["Take 2x from both sides: 4x − 4 = 20", "4x = 24", "x = 6"]},
     "wedo": {"q": "Solve 5w − 9 = 3w + 7.", "steps": ["Take 3w from both sides: 2w − 9 = 7", "2w = 16", "w = 8"]}},
    {"change": "the bigger x term on the right.",
     "method": {"title": "Bigger x term on the right", "steps": [["Take the smaller x term from both sides.", "19 = 3x + 4"], ["Undo the + or −.", "15 = 3x"], ["Divide, then write x first.", "x = 5"]]},
     "ido": {"q": "Solve 2x + 19 = 5x + 4.", "steps": ["Take 2x from both sides: 19 = 3x + 4", "15 = 3x", "x = 5"], "graph": two(2, 19, 5, 4, 5)},
     "wedo": {"q": "Solve 3n + 30 = 7n + 2.", "steps": ["Take 3n from both sides: 30 = 4n + 2", "28 = 4n", "n = 7"]}}],
   "cloze": {"text": "When the {unknown} is on both sides, take the smaller x term from both sides. The equation stays {balanced} and becomes a two-step {equation}.",
             "extra": ["perimeter", "identity", "coefficient"]},
   "mcqs": [
    {"q": "To solve 4x + 5 = x + 20, what is a good first step?", "opts": ["Take x from both sides", "Take 5 from one side", "Divide both sides by 4", "Add x to both sides"], "ans": "A",
     "why": ["✓ That leaves 3x + 5 = 20", "Always both sides", "x + 20 doesn't divide by 4 neatly", "That puts more x's on each side"], "notes": ""},
    {"q": "Solve 6x + 1 = 2x + 17.", "opts": ["4", "2", "16", "4.5"], "ans": "A",
     "why": ["✓ 4x + 1 = 17, so 4x = 16", "Added 2x instead of taking it away: 8x = 16", "Stopped at 4x = 16", "Added 1 instead of taking it away"], "notes": ""}],
   "miscons": [
    {"who": "Zara", "task": "Solve 7x + 2 = 3x + 18.",
     "lines": ["10x + 2 = 18", "10x = 16", "x = 1.6"], "wrong": 0,
     "why": "Zara added 3x to the left side. To remove 3x, take it from both sides.",
     "fix": ["4x + 2 = 18", "4x = 16", "x = 4"],
     "graph": two(7, 2, 3, 18, 4), "notes": "Check: 7 × 4 + 2 = 30 and 3 × 4 + 18 = 30 ✓"}],
   "activity": {"title": "Unknowns on both sides", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The bars are equal: 4x + 2 = x + 11. Take x from both sides: □x + 2 = 11.", "a": "3"},
       {"q": "Solve 3x + 2 = 11.", "a": "3"},
       {"q": "Take 2x from both sides of 5x + 1 = 2x + 13. You get □x + 1 = 13.", "a": "3"},
       {"q": "Solve 3x + 1 = 13.", "a": "4"},
       {"q": "Solve 3x + 4 = x + 10.", "a": "3"}],
     "yellow": [
       {"q": "Solve 6x + 5 = 2x + 29.", "a": "6"},
       {"q": "Solve 5x − 3 = 2x + 12.", "a": "5"},
       {"q": "Solve 7x − 8 = 4x + 13.", "a": "7"},
       {"q": "Solve 2x + 25 = 5x + 7.", "a": "6"},
       {"q": "Solve 9x − 12 = 5x + 8.", "a": "5"}],
     "red": [
       {"q": "Solve 3(x + 4) = x + 20.", "a": "4"},
       {"q": "Solve 4x + 7 = 7x − 8.", "a": "5"},
       {"q": "Solve 2.5x + 3 = x + 9.", "a": "4"},
       {"q": "Solve 5x + 2 = 2x − 7.", "a": "−3"},
       {"q": "For which value of x is 4x + 1 equal to 2x + 9? What is the value of each expression then?", "a": "x = 4; both are 17"}]},
    "graph": {"tier": "green", **two(4, 2, 1, 11, 3)}},
   "hinge": {"q": "Solve 5x + 4 = 2x + 19.", "opts": ["5", "15", "3", "19"], "ans": "A", "fs": "30",
    "why": ["✓ 3x + 4 = 19, 3x = 15", "Stopped at 3x = 15", "Gave the coefficient, 3", "Read off the number on the right"], "notes": ""}},
  {"short": "Shapes", "title": "Equating expressions in shapes", "los": "Objective 2", "sectionAnim": "shape",
   "concept": {"title": "Equal lengths make an equation",
    "points": ["Opposite sides of a rectangle are equal. If one side is (3x + 1) and the opposite side is (x + 9), then 3x + 1 = x + 9.",
               "Solve: take x from both sides, 2x + 1 = 9, so x = 4. Each of those sides is 13.",
               "In the same way, if two shapes have the same perimeter, set the two perimeter expressions equal."],
    "key": "Equal lengths give equal expressions",
    "graph": rect2("3x + 1", "x + 9", "5"),
    "notes": "Check: 3 × 4 + 1 = 13 and 4 + 9 = 13 ✓"},
   "pairs": [
    {"change": "opposite sides.",
     "method": {"title": "Opposite sides", "steps": [["Opposite sides are equal: set them equal.", "3x + 1 = x + 9"], ["Solve: take x from both sides.", "2x = 8, x = 4"], ["Answer the question.", "Each side: 13 cm"]]},
     "ido": {"q": "A rectangle has opposite sides of (3x + 1) cm and (x + 9) cm. Find x, then the length of those sides.", "steps": ["3x + 1 = x + 9", "2x + 1 = 9, so x = 4", "Each side: 3 × 4 + 1 = 13 cm"], "graph": rect2("3x + 1", "x + 9", "5")},
     "wedo": {"q": "A rectangle has opposite sides of (5y − 2) cm and (2y + 13) cm. Find y, then the length of those sides.", "steps": ["5y − 2 = 2y + 13", "3y = 15, y = 5", "Each side: 23 cm"]}},
    {"change": "equal sides.",
     "method": {"title": "Equal sides", "steps": [["Choose two sides and set them equal.", "2x + 5 = 4x − 3"], ["Solve.", "8 = 2x, x = 4"], ["Check with the third side.", "4 + 9 = 13 ✓"]]},
     "ido": {"q": "An equilateral triangle has sides of (2x + 5) cm, (4x − 3) cm and (x + 9) cm. Find x.", "steps": ["2x + 5 = 4x − 3", "8 = 2x, so x = 4", "Check: every side is 13 cm ✓"], "graph": tri3("x + 9", "4x − 3", "2x + 5")},
     "wedo": {"q": "An equilateral triangle has sides of (3y + 1) cm, (5y − 9) cm and (y + 11) cm. Find y.", "steps": ["3y + 1 = 5y − 9", "10 = 2y, so y = 5", "Check: every side is 16 cm ✓"]}},
    {"change": "the same perimeter.",
     "method": {"title": "Same perimeter", "steps": [["Write each perimeter.", "4x + 12 and 2x + 20"], ["Set them equal.", "4x + 12 = 2x + 20"], ["Solve.", "2x = 8, x = 4"]]},
     "ido": {"q": "A square has sides of (x + 3) cm. A rectangle is (x + 8) cm by 2 cm. They have the same perimeter. Find x.", "steps": ["Square: 4x + 12. Rectangle: 2x + 20", "4x + 12 = 2x + 20", "2x = 8, so x = 4"]},
     "wedo": {"q": "An equilateral triangle has sides of (2y + 2) cm. A square has sides of (y + 4) cm. They have the same perimeter. Find y.", "steps": ["Triangle: 6y + 6. Square: 4y + 16", "6y + 6 = 4y + 16", "2y = 10, so y = 5"]}}],
   "cloze": {"text": "Opposite sides of a rectangle are equal, and so are all the sides of an equilateral triangle. Setting one {expression} equal to another gives an {equation}. Two shapes with the same {perimeter} work the same way.",
             "extra": ["identity", "coefficient", "solution"]},
   "mcqs": [
    {"q": "A rectangle has opposite sides of (4x − 1) cm and (2x + 7) cm. Find x.", "opts": ["4", "3", "8", "1"], "ans": "A",
     "why": ["✓ 2x − 1 = 7, so 2x = 8", "Took 1 away instead of adding it", "Stopped at 2x = 8", "Added the x terms instead of subtracting"], "notes": ""},
    {"q": "A square with sides of (x + 2) cm has the same perimeter as an equilateral triangle with sides of (x + 4) cm. Find x.", "opts": ["4", "2", "6", "24"], "ans": "A",
     "why": ["✓ 4x + 8 = 3x + 12", "Forgot to multiply the numbers: 4x + 2 = 3x + 4", "That is the square's side", "That is the perimeter"], "notes": ""}],
   "miscons": [
    {"who": "Ben", "task": "An equilateral triangle has sides of (3x − 2) cm and (x + 8) cm. Find the length of one side.",
     "lines": ["3x − 2 = x + 8", "2x = 10", "So each side is 5 cm"], "wrong": 2,
     "why": "x = 5, but the side is 3x − 2, not x.",
     "fix": ["x = 5", "Each side: 3 × 5 − 2 = 13 cm"],
     "graph": tri3("x + 8", "3x − 2", "3x − 2"), "notes": "Check: x + 8 = 13 ✓"}],
   "activity": {"title": "Equating expressions in shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Opposite sides are equal: 2x + 3 = x + 7. Find x.", "a": "4"},
       {"q": "A rectangle has opposite sides of 3x cm and (x + 10) cm. Find x.", "a": "5"},
       {"q": "An equilateral triangle has two sides marked 2x cm and (x + 6) cm. Find x.", "a": "6"},
       {"q": "A square has sides marked 4x cm and (x + 9) cm. Find x.", "a": "3"},
       {"q": "When x = 3, how long is a side of (x + 9) cm?", "a": "12"}],
     "yellow": [
       {"q": "A rectangle has opposite sides of (5x − 4) cm and (3x + 6) cm. Find x.", "a": "5"},
       {"q": "A rectangle has opposite sides of (4x + 1) cm and (2x + 9) cm. Find x, then the length of those sides.", "a": "x = 4, sides 17 cm"},
       {"q": "An equilateral triangle has sides of (2x + 7) cm, (5x − 2) cm and (x + 10) cm. Find x.", "a": "3"},
       {"q": "A square has sides of (x + 5) cm. A rectangle is (x + 9) cm by 3 cm. They have the same perimeter. Find x.", "a": "2"},
       {"q": "A regular hexagon has sides of x cm. A square has sides of (x + 4) cm. They have the same perimeter. Find x.", "a": "8"}],
     "red": [
       {"q": "An isosceles triangle has equal sides of (3x − 1) cm and (x + 7) cm, and a base of x cm. Find its perimeter.", "a": "26 cm"},
       {"q": "A rectangle is (2x + 1) cm by (x + 3) cm. A square has sides of (x + 4) cm. They have the same perimeter. Find x.", "a": "4"},
       {"q": "A regular pentagon has sides of (x + 2) cm. A regular hexagon has sides of (x − 1) cm. They have the same perimeter. Find x.", "a": "16"},
       {"q": "A rectangle is (3x − 5) cm long and (x + 1) cm wide. Its length is twice its width. Find x.", "a": "7"},
       {"q": "A square has sides of (2x + 1) cm. An equilateral triangle has sides of (3x − 2) cm. They have the same perimeter. Find the perimeter.", "a": "84 cm"}]},
    "graph": {"tier": "green", **rect2("2x + 3", "x + 7", "6")}},
   "problem": {"title": "Matching fences",
    "context": "Two gardens use exactly the same length of fence. Garden A is a square with sides of (x + 6) metres. Garden B is a rectangle (2x + 3) metres long and x metres wide.",
    "question": "(a) Garden A's perimeter is 4x + □. What goes in the box? (b) Find x. (c) How many metres of fence does each garden use?",
    "think": ["Garden A: 4 lots of (x + 6).", "Garden B: 2 lengths and 2 widths: 6x + 6.", "Set the perimeters equal and solve, then substitute."],
    "graph": rect2("2x + 3", "2x + 3", "x"),
    "answer": ["(a) 4(x + 6) ≡ 4x + 24, so the box is 24.", "(b) 4x + 24 = 6x + 6, so 18 = 2x and x = 9.", "(c) Garden A: 4 × 15 = 60 metres. Garden B: 2 × 21 + 2 × 9 = 60 metres ✓"],
    "notes": "Extension: which garden has the bigger area? (A: 225 m², B: 189 m².)"},
   "hinge": {"q": "A rectangle has opposite sides of (5x − 3) cm and (2x + 9) cm. How long are those sides?", "opts": ["17", "4", "12", "2"], "ans": "A", "fs": "30",
    "why": ["✓ 3x = 12, x = 4, so each side is 17 cm", "That is x, not the side", "Stopped at 3x = 12", "Took 3 away instead of adding it: 3x = 6"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Solve 4x + 3 = x + 15.", "x = 4",
        ["Take x from both sides: 3x + 3 = 15", "3x = 12", "x = 4"],
        tw("Solve 5x + 2 = 2x + 14.", "x = 4", ["3x + 2 = 14", "3x = 12", "x = 4"])),
   item("LO1", "Solve 6x − 1 = 2x + 11.", "x = 3",
        ["Take 2x from both sides: 4x − 1 = 11", "4x = 12", "x = 3"],
        tw("Solve 5x − 4 = 3x + 10.", "x = 7", ["2x − 4 = 10", "2x = 14", "x = 7"])),
   item("LO1", "Write and solve the equation shown by the bar model.", "3x + 8 = 5x + 2, x = 3",
        ["3x + 8 = 5x + 2", "Take 3x from both sides: 8 = 2x + 2", "6 = 2x, x = 3"],
        tw("Solve 2x + 9 = 4x + 1.", "x = 4", ["9 = 2x + 1", "8 = 2x", "x = 4"]), graph=two(3, 8, 5, 2, 3)),
   item("LO2", "A rectangle has opposite sides of (3x + 2) cm and (x + 10) cm. Find x.", "x = 4",
        ["3x + 2 = x + 10", "2x + 2 = 10", "2x = 8, x = 4"],
        tw("A rectangle has opposite sides of (4x − 3) cm and (2x + 7) cm. Find x.", "x = 5", ["4x − 3 = 2x + 7", "2x = 10", "x = 5"])),
   item("LO2", "An equilateral triangle has sides of (2x + 1) cm and (x + 6) cm. Find the length of a side.", "11 cm",
        ["2x + 1 = x + 6", "x = 5", "Side: 2 × 5 + 1 = 11 cm"],
        tw("An equilateral triangle has sides of (3x − 4) cm and (x + 8) cm. Find the length of a side.", "14 cm", ["3x − 4 = x + 8", "x = 6", "Side: 14 cm"]))],
  "silver": [
   item("LO1", "Solve 3x + 20 = 7x + 4.", "x = 4",
        ["Take 3x from both sides: 20 = 4x + 4", "16 = 4x", "x = 4"],
        tw("Solve 2x + 18 = 5x + 3.", "x = 5", ["18 = 3x + 3", "15 = 3x", "x = 5"])),
   item("LO1", "Solve 8x − 7 = 3x + 18.", "x = 5",
        ["5x − 7 = 18", "5x = 25", "x = 5"],
        tw("Solve 9x − 10 = 4x + 15.", "x = 5", ["5x − 10 = 15", "5x = 25", "x = 5"])),
   item("LO2", "A square has sides of (x + 6) cm. A rectangle is (3x + 1) cm by 5 cm. They have the same perimeter. Find x.", "x = 6",
        ["Square: 4x + 24. Rectangle: 6x + 12", "4x + 24 = 6x + 12", "12 = 2x, x = 6"],
        tw("A square has sides of (x + 2) cm. An equilateral triangle has sides of (x + 5) cm. They have the same perimeter. Find x.", "x = 7", ["4x + 8 = 3x + 15", "x = 7", "Both perimeters: 36 cm"])),
   item("LO2", "An isosceles triangle has equal sides of (4x − 5) cm and (2x + 3) cm, and a base of (x + 2) cm. Find its perimeter.", "28 cm",
        ["4x − 5 = 2x + 3, so x = 4", "Sides 11, 11 and 6", "Perimeter: 28 cm"],
        tw("An isosceles triangle has equal sides of (5x − 7) cm and (3x + 1) cm, and a base of x cm. Find its perimeter.", "30 cm", ["x = 4", "Sides 13, 13 and 4", "Perimeter: 30 cm"])),
   item("LO2", "A rectangle is (4x − 3) cm long and (x + 1) cm wide. Its length is 3 times its width. Find x.", "x = 6",
        ["4x − 3 = 3(x + 1)", "4x − 3 = 3x + 3", "x = 6"],
        tw("A rectangle is (5x − 2) cm long and (x + 5) cm wide. Its length is twice its width. Find x.", "x = 4", ["5x − 2 = 2x + 10", "3x = 12", "x = 4"]))],
  "gold": [
   item("LO1", "Solve 4(x + 3) = 2(x + 10).", "x = 4",
        ["4x + 12 = 2x + 20", "2x + 12 = 20", "2x = 8, x = 4"],
        tw("Solve 5(x − 1) = 3(x + 5).", "x = 10", ["5x − 5 = 3x + 15", "2x = 20", "x = 10"])),
   item("LO1", "Solve 7 − 2x = x − 8.", "x = 5",
        ["Add 2x to both sides: 7 = 3x − 8", "15 = 3x", "x = 5"],
        tw("Solve 20 − 3x = 2x − 5.", "x = 5", ["20 = 5x − 5", "25 = 5x", "x = 5"])),
   item("LO2", "A regular hexagon has sides of (x + 1) cm. A regular pentagon has sides of (x + 3) cm. They have the same perimeter. Find the perimeter.", "60 cm",
        ["6x + 6 = 5x + 15", "x = 9", "Perimeter: 6 × 10 = 60 cm"],
        tw("A square has sides of (x + 5) cm. A regular pentagon has sides of (x + 2) cm. They have the same perimeter. Find the perimeter.", "60 cm", ["4x + 20 = 5x + 10", "x = 10", "Perimeter: 60 cm"])),
   item("LO2", "A rectangle is (x + 7) cm by (x + 1) cm. A square with sides of (2x − 1) cm has the same perimeter. Find the area of the square.", "81 cm²",
        ["4x + 16 = 8x − 4", "20 = 4x, x = 5", "Side 9 cm, area 81 cm²"],
        tw("A rectangle is (2x + 4) cm by x cm. A square with sides of (x + 5) cm has the same perimeter. Find the area of the square.", "121 cm²", ["6x + 8 = 4x + 20", "x = 6", "Side 11 cm, area 121 cm²"])),
   item("LO2", "Show that a square with sides of (x + 3) cm and a rectangle (x + 5) cm by (x + 1) cm always have the same perimeter.", "Both perimeters are 4x + 12: an identity",
        ["Square: 4(x + 3) ≡ 4x + 12", "Rectangle: 2(x + 5) + 2(x + 1) ≡ 4x + 12", "The same for every x: an identity"],
        tw("Show that a square with sides of (x + 2) cm and a rectangle (x + 4) cm by (x + 1) cm can never have the same perimeter.", "4x + 8 = 4x + 10 is never true", ["Square: 4x + 8", "Rectangle: 4x + 10", "8 is never 10: no solution"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 5x + 3 = 2x + 18.", "a": "x = 5"},
           {"q": "A rectangle has opposite sides of (4x − 2) cm and (x + 13) cm. Find x.", "a": "x = 5"}],
 "exitB": [{"q": "Solve 6x + 1 = 2x + 25.", "a": "x = 6"},
           {"q": "An equilateral triangle has sides of (3x − 1) cm and (x + 9) cm. Find x.", "a": "x = 5"}],
 "plenary": {"q": "Why do we take the smaller x term from both sides?",
   "follow": "Next lesson: solving further linear equations.",
   "graph": two(5, 3, 2, 15, 4),
   "notes": "Taking the smaller x term leaves x on one side only, with a positive coefficient. Doing it to both sides keeps the bars equal."},
}
save(Ld, "u2-l5")
