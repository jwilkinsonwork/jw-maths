# Builds u3-l5.json: Year 8 Unit 3 Lesson 5, Forming inequalities (perimeter, length and angles)
import sys, math as _m5; sys.path.insert(0, "/home/claude/web/u3lib")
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
OPS = {">": lambda a, b: a > b, "≥": lambda a, b: a >= b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b}
def sol(f, sym):
    """f(x) sym 0 for a linear f: (boundary, symbol for x), checked by testing either side"""
    k = f(1) - f(0); bnd = round(-f(0) / k, 9); bnd = int(bnd) if bnd == int(bnd) else bnd
    s = sym if k > 0 else {"<": ">", ">": "<", "≤": "≥", "≥": "≤"}[sym]
    up = s in ">≥"; assert OPS[sym](f(bnd + 0.01), 0) == up and OPS[sym](f(bnd - 0.01), 0) == (not up) and OPS[sym](f(bnd), 0) == (s in "≤≥")
    return (bnd, s)
def S_(f, sym, want): assert sol(f, sym) == want, (sol(f, sym), want)

# ---------- diagrams ----------
def rect(wt, ht, w=6, h=3.2):
    return poly([[0, 0], [w, 0], [w, h], [0, h]], sides=[{"i": 0, "t": wt}, {"i": 1, "t": ht}, {"i": 2, "t": wt}, {"i": 3, "t": ht}])
def trisides(a, b, c, pts=((0, 0), (6, 0), (2.2, 3.6))):
    return poly([list(p) for p in pts], sides=[{"i": 0, "t": a}, {"i": 1, "t": b}, {"i": 2, "t": c}])
COLS = ["#0F9D8A", "#C26A12", "#4A6CF7", "#B5478C"]
def an(c, a, b, t, i, r=None):
    d = {"at": c, "a": a, "b": b, "t": t, "c": COLS[i % 4]}
    if r: d["r"] = r
    return d
def trid(A, B, labs):
    """Triangle drawn with angle A bottom left and B bottom right; labs = labels for [A, B, C]."""
    P3 = tri(A, B, 6)
    segs = [{"a": P3[i], "b": P3[(i + 1) % 3]} for i in range(3)]
    return circ(segs=segs, angs=[an(P3[i], P3[(i + 1) % 3], P3[(i + 2) % 3], labs[i], i, 2.0) for i in range(3) if labs[i]], aspect=1.4)

# ---------- checks ----------
# Do Now
S_(lambda x: 3 * x - 4 - 11, "≥", (5, "≥")); assert len(ints(btw(-2, False, 3, True))) == 5 and 40 - 3 * 9 == 13 and 20 - 12 / 4 * 2 == 14
# cycle 1: perimeter and length
S_(lambda x: 2 * x + 10 - 26, ">", (8, ">")); S_(lambda x: 4 * x - 36, "≤", (9, "≤")); S_(lambda x: x + 4 - 10, "<", (6, "<"))
S_(lambda x: 2 * (x + x + 3) - 30, "<", (6, "<")); S_(lambda x: x + x + 2 + 2 * x - 26, "≥", (6, "≥")); S_(lambda x: 4 * (x - 1) - 20, ">", (6, ">"))
S_(lambda x: 2 * x + 6 - 20, "≤", (7, "≤")); S_(lambda x: x + x + 2 * x + 1 - 25, "<", (6, "<"))
S_(lambda w: 2 * (w + w + 3) - 46, "≤", (10, "≤")); S_(lambda x: 2 * (2 * x + 1 + x - 2) - 34, ">", (6, ">")); assert max(x for x in range(1, 50) if x < 4 + 7 and 4 < 7 + x and 7 < 4 + x) == 10
S_(lambda x: 6 * (x + 2) - 48, "<", (6, "<")); S_(lambda x: 5 * (2 * (x + 2 * x)) - 300, "≤", (10, "≤"))
S_(lambda x: 2 * (x + 1) + 8 - 22, "<", (6, "<")); assert 22 - 1 == 21 and 22 - 5 == 17                   # hinge 1
S_(lambda x: 2 * x + 8 - 30, "<", (11, "<"))                                                            # mcq 2
S_(lambda x: 2 * x + 12 - 40, "≤", (14, "≤"))                                                           # misconception
# concept: x by x + 3, perimeter < 30
S_(lambda x: 4 * x + 6 - 30, "<", (6, "<"))
# cycle 2: angles
S_(lambda x: 3 * x - 90, "<", (30, "<")); S_(lambda x: x + 40 - 90, ">", (50, ">")); assert 180 - 100 == 80
S_(lambda x: 180 - 3 * x - 90, ">", (30, "<")); S_(lambda x: 170 - 2 * x - 60, ">", (55, "<")); S_(lambda x: 180 - 2 * x - 90, "<", (45, ">")); S_(lambda x: 180 - 5 * x - 30, "≥", (30, "≤"))
assert sol(lambda x: 3 * x - 90, "<") == (30, "<") and sol(lambda x: 180 - 4 * x - 90, "<") == (22.5, ">")
S_(lambda x: 2 * x + 10 - 90, ">", (40, ">")); S_(lambda x: (180 - 4 * x) / 2 - 50, ">", (20, "<")); S_(lambda x: 140 - x - 90, ">", (50, "<")); S_(lambda x: 360 - 5 * x - 100, ">", (52, "<"))
S_(lambda x: 180 - 5 * x - 90, ">", (18, "<"))                                                          # hinge 2
S_(lambda x: 130 - x - 90, "<", (40, ">"))                                                              # mcq 2
assert 180 - 3 * 20 > 90                                                                                # misconception check
assert max(w for w in range(0, 50) if 2 * (w + w + 4) <= 40) == 8 and 8 * 12 == 96                    # problem
assert max(x for x in range(1, 50) if 3 * (2 * x - 1) <= 33) == 6                                       # activity red 13
# practice
S_(lambda x: 4 * x - 28, ">", (7, ">")); S_(lambda x: 4 * x - 36, "<", (9, "<")); S_(lambda x: 2 * x + 8 - 30, "≤", (11, "≤")); S_(lambda x: 2 * x + 12 - 32, "≥", (10, "≥"))
S_(lambda x: 2 * x - 90, "<", (45, "<")); S_(lambda x: 4 * x - 90, "<", (22.5, "<")); S_(lambda x: 180 - x - 70, "<", (110, ">")); S_(lambda x: 180 - x - 130, ">", (50, "<"))
S_(lambda x: x + 2 * x + x + 5 - 33, "<", (7, "<")); S_(lambda x: x + x + 1 + 3 * x - 21, "≥", (4, "≥"))
assert max(w for w in range(0, 50) if 6 * w <= 54) == 9 and max(w for w in range(0, 50) if 8 * w < 56) == 6
S_(lambda x: 180 - 4 * x - 90, ">", (22.5, "<")); S_(lambda x: 180 - 3 * x - 90, "<", (30, ">")); S_(lambda x: 180 - 2 * x - 90, ">", (45, "<")); S_(lambda x: 180 - 2 * x - 90, "<", (45, ">"))
S_(lambda x: 2 * x - (x + 30), ">", (30, ">")); S_(lambda x: 3 * x - (x + 40), ">", (20, ">"))
assert [x for x in range(1, 30) if x < 14 and 5 < 9 + x and 9 < 5 + x] == list(range(5, 14)) and [x for x in range(1, 30) if x < 11 and 8 < 3 + x] == [6, 7, 8, 9, 10]
assert [x for x in range(-10, 30) if 18 < 2 * (x + 2 + x - 1) < 30] == [5, 6] and [x for x in range(-10, 30) if 26 < 2 * (x + 3 + x) < 42] == [6, 7, 8]
assert [x for x in [i / 2 for i in range(0, 200)] if 3 * x < 90 and 180 - 4 * x < 90 and x > 0][0] == 23 and [x for x in range(1, 90) if 2 * x < 90 and 180 - 3 * x < 90] == list(range(31, 45))
assert 180 - 3 * 40 == 60 and sol(lambda x: 180 - 5 * x - 90, ">") == (18, "<")
assert max(x for x in range(0, 200) if 4 * (2 * (x + x + 20)) <= 800) == 40 and max(x for x in range(0, 200) if 6 * (2 * (x + 2 * x)) <= 540) == 15
# exit tickets
S_(lambda x: 2 * x + 14 - 34, "<", (10, "<")); S_(lambda x: 180 - 3 * x - 90, ">", (30, "<")); S_(lambda x: 4 * (x + 2) - 40, "≥", (8, "≥")); S_(lambda x: 180 - 2 * x - 90, "<", (45, ">"))

R5 = rect("x cm", "5 cm")
T2 = trid(36, 72, ["x", "2x", "?"])

Ld = {
 "id": "U3-L5", "unit": "Year 8 · Forming and solving inequalities", "title": "Forming inequalities",
 "objectives": [
  {"n": "1", "short": "Perimeter and length", "head": "Perimeter and length",
   "text": "I can form an inequality from a perimeter or a length, choosing the symbol from the words, and solve it.",
   "pos": "Understand inequalities as representations of relationships from contexts; be able to form inequalities to express relationships in perimeter", "cycle": "Part 1"},
  {"n": "2", "short": "Angles", "head": "Angles",
   "text": "I can form an inequality from facts about angles, such as an angle being acute or obtuse, and solve it.",
   "pos": "Experience forming inequalities from given contexts", "cycle": "Part 2"}],
 "timing": TIMING("perimeter and length", "angles"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Perimeter", "remind": "Add the lengths of all the sides.", "eg": "a rectangle x by 5: x + 5 + x + 5 = 2x + 10"},
  {"title": "Angle facts", "remind": "A triangle's angles add to 180°; so do angles on a straight line.", "eg": "angles x and 2x in a triangle: the third is 180 − 3x"},
  {"title": "Solving inequalities", "remind": "Do the same to both sides.", "eg": "2x + 10 > 26: 2x > 16, x > 8"}],
 "explore": {"title": "the shape stretcher",
  "intro": "A guided investigation, then free play. The shape's sides or angles are written with x. Slide x and watch the shape change. Is the condition true? Find the boundary, then the set of values of x.",
  "prompts": ["Which words told you the symbol?", "What happens to the third angle as x grows?", "Why can't x be any number at all?", "Which values of x make the shape impossible?"]},
 "keywords": [KW["perimeter"], KW["acute angle"], KW["obtuse angle"], KW["at least"], KW["at most"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L4 Solving inequalities", "q": "Solve 3x − 4 ≥ 11.", "a": "x ≥ 5"},
  {"tag": "LAST WEEK · Y8 U3 L1 Describing sets of numbers", "q": "How many integers satisfy −2 ≤ x < 3?", "a": "5"},
  {"tag": "LAST MONTH · Y8 U1 L5 Number grid sequences", "q": "Find the 10th term of 40, 37, 34, 31, …", "a": "40 − 9 × 3 = 13"},
  {"tag": "LAST YEAR · Y7 U4 L1 Equal and non-equal priority", "q": "Work out 20 − 12 ÷ 4 × 2.", "a": "20 − 6 = 14"}],
 "cycles": [
  {"short": "Perimeter and length", "title": "Perimeter and length", "los": "Objective 1", "sectionAnim": "perim",
   "concept": {"title": "From words to an inequality",
    "points": ["Write the quantity with x: a rectangle x by x + 3 has perimeter x + x + 3 + x + x + 3 = 4x + 6.",
               "Choose the symbol from the words: ‘less than 30’ means 4x + 6 < 30. ‘At most’ is ≤, ‘at least’ is ≥.",
               "Solve it: 4x < 24, so x < 6. A length must be positive too, so 0 < x < 6."],
    "key": "Write the quantity, choose the symbol, then solve",
    "graph": rect("x", "x + 3"),
    "notes": "The words decide the symbol: less than <, at most ≤, more than >, at least ≥."},
   "pairs": [
    {"change": "one length.",
     "method": {"title": "Words into symbols", "steps": [["Write the length with x.", "x + 4"], ["Choose the symbol.", "less than: <"], ["Solve.", "x + 4 < 10, x < 6"]]},
     "ido": {"q": "A pole is (x + 4) metres long. It is less than 10 metres long. Write and solve an inequality.", "steps": ["Length: x + 4", "less than 10: x + 4 < 10", "x < 6"]},
     "wedo": {"q": "A plank is (2x + 1) metres long. It is at least 9 metres long. Write and solve an inequality.", "steps": ["Length: 2x + 1", "at least 9: 2x + 1 ≥ 9", "x ≥ 4"]}},
    {"change": "a perimeter.",
     "method": {"title": "Perimeter", "steps": [["Add every side.", "x + 5 + x + 5 = 2x + 10"], ["Choose the symbol.", "more than 26: >"], ["Solve.", "2x > 16, x > 8"]]},
     "ido": {"q": "A rectangle is x cm by 5 cm. Its perimeter is more than 26 cm. Write and solve an inequality.", "steps": ["Perimeter: 2x + 10", "2x + 10 > 26", "2x > 16, so x > 8"], "graph": R5},
     "wedo": {"q": "A square has side x cm. Its perimeter is at most 36 cm. Write and solve an inequality.", "steps": ["Perimeter: 4x", "4x ≤ 36", "x ≤ 9"]}},
    {"change": "x in every side.",
     "method": {"title": "Sides with x", "steps": [["Add every side and collect.", "x + x + 2 + 2x = 4x + 2"], ["Choose the symbol.", "at least 26: ≥"], ["Solve.", "4x ≥ 24, x ≥ 6"]]},
     "ido": {"q": "A triangle has sides x, x + 2 and 2x. Its perimeter is at least 26. Write and solve an inequality.", "steps": ["Perimeter: 4x + 2", "4x + 2 ≥ 26", "4x ≥ 24, so x ≥ 6"], "graph": trisides("2x", "x + 2", "x", pts=((0, 0), (6, 0), (2.42, 1.78)))},
     "wedo": {"q": "A rectangle is x cm by (x + 3) cm. Its perimeter is less than 30 cm. Write and solve an inequality.", "steps": ["Perimeter: 4x + 6", "4x + 6 < 30", "4x < 24, so x < 6"]}}],
   "cloze": {"text": "The {perimeter} is the distance around a shape: add every side. ‘At most’ means the symbol {≤}, and ‘at least’ means {≥}.",
             "extra": ["<", ">", "area"]},
   "mcqs": [
    {"q": "Which inequality says ‘the perimeter of a square of side x is at least 20’?", "opts": ["4x ≥ 20", "4x > 20", "x ≥ 20", "4x ≤ 20"], "ans": "A",
     "why": ["✓ perimeter 4x; at least is ≥", "At least includes 20 itself", "The perimeter is 4x, not x", "That says at most"], "notes": ""},
    {"q": "A triangle has sides x, x and 8. Its perimeter is less than 30. Solve the inequality.", "opts": ["x < 11", "x < 22", "x < 15", "x > 11"], "ans": "A",
     "why": ["✓ 2x + 8 < 30, so 2x < 22", "Didn't divide by 2", "Left out the 8: 2x < 30", "The symbol doesn't turn round"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "A rectangle is x cm by 6 cm. Its perimeter is at most 40 cm. Find x.",
     "lines": ["Perimeter: x + 6", "x + 6 ≤ 40", "x ≤ 34"], "wrong": 0,
     "why": "The perimeter goes all the way round: x + 6 + x + 6 = 2x + 12.",
     "fix": ["Perimeter: 2x + 12", "2x + 12 ≤ 40", "2x ≤ 28, so x ≤ 14"], "notes": "Sketch the shape and label every side before adding."}],
   "activity": {"title": "Perimeter and length", "mins": 7,
    "tiers": {"green": [
       {"q": "The rectangle is x cm by 5 cm. Which expression is its perimeter: 2x + 10, x + 5, 5x or 2x + 5?", "a": "2x + 10"},
       {"q": "Its perimeter is more than 26 cm. Write and solve an inequality for x.", "a": "2x + 10 > 26, so x > 8"},
       {"q": "A square has side x cm. Its perimeter is at most 36 cm. Solve 4x ≤ 36.", "a": "x ≤ 9"},
       {"q": "Write ‘x is at least 7’ as an inequality.", "a": "x ≥ 7"},
       {"q": "A pole is (x + 4) metres long. It is less than 10 metres long. Solve the inequality.", "a": "x < 6"}],
     "yellow": [
       {"q": "A rectangle is x cm by (x + 3) cm. Its perimeter is less than 30 cm. Solve for x.", "a": "4x + 6 < 30, so x < 6"},
       {"q": "A triangle has sides x, x + 2 and 2x. Its perimeter is at least 26. Solve for x.", "a": "4x + 2 ≥ 26, so x ≥ 6"},
       {"q": "A square has side (x − 1) cm. Its perimeter is more than 20 cm. Solve for x.", "a": "4(x − 1) > 20, so x > 6"},
       {"q": "An isosceles triangle has sides x cm, x cm and 6 cm. Its perimeter is at most 20 cm. Find the largest x.", "a": "7"},
       {"q": "A rope is cut into lengths x, x and (2x + 1) metres. It is shorter than 25 metres. Solve for x.", "a": "4x + 1 < 25, so x < 6"}],
     "red": [
       {"q": "A rectangle's length is 3 cm more than its width w. Its perimeter is at most 46 cm. Find the greatest whole-number w.", "a": "10"},
       {"q": "A rectangle is (2x + 1) cm by (x − 2) cm. Its perimeter is more than 34 cm. Solve for x.", "a": "6x − 2 > 34, so x > 6"},
       {"q": "An equilateral triangle has side (2x − 1) cm. Its perimeter is at most 33 cm. Solve for x.", "a": "3(2x − 1) ≤ 33, so x ≤ 6"},
       {"q": "A regular hexagon has side (x + 2) cm. Its perimeter is less than 48 cm. Solve for x.", "a": "6(x + 2) < 48, so x < 6"},
       {"q": "A garden is x by 2x metres. Fencing all round costs £5 a metre, and Ali has at most £300. Find the greatest whole-number x.", "a": "10"}]},
    "graph": {"tier": "green", **R5}},
   "hinge": {"q": "A rectangle is (x + 1) cm by 4 cm. Its perimeter is less than 22 cm. Which is the solution?", "opts": ["x < 6", "x < 21", "x < 17", "x > 6"], "ans": "A", "fs": "30",
    "why": ["✓ 2(x + 1) + 8 < 22, so 2x < 12", "Used one side only: x + 1 < 22", "Added each side once: x + 5 < 22", "The symbol doesn't turn round"], "notes": ""}},
  {"short": "Angles", "title": "Angles", "los": "Objective 2", "sectionAnim": "angles",
   "concept": {"title": "Inequalities from angle facts",
    "points": ["Write the angle with x: a triangle with angles x and 2x has a third angle of 180 − 3x.",
               "Turn the fact into an inequality: ‘obtuse’ means more than 90°, so 180 − 3x > 90. ‘Acute’ means less than 90°.",
               "Solve it. Add 3x to both sides so x stays positive: 180 > 90 + 3x, so 90 > 3x and x < 30."],
    "key": "Write the angle, turn the fact into a symbol, solve",
    "graph": T2,
    "notes": "Test it: x = 20 gives a third angle of 120°, obtuse. x = 40 gives 60°, acute."},
   "pairs": [
    {"change": "one angle.",
     "method": {"title": "Acute or obtuse", "steps": [["Write the fact as an inequality.", "acute: 3x < 90"], ["Solve.", "x < 30"], ["Think: can x be 0 or less?", "no: 0 < x < 30"]]},
     "ido": {"q": "An angle of 3x is acute. Write and solve an inequality for x.", "steps": ["Acute: 3x < 90", "x < 30", "An angle is positive, so 0 < x < 30"]},
     "wedo": {"q": "An angle of (x + 40)° is obtuse and less than 180°. Find the smallest whole-number value of x.", "steps": ["Obtuse: x + 40 > 90", "x > 50", "Smallest whole number: 51"]}},
    {"change": "the third angle.",
     "method": {"title": "The angle that's left", "steps": [["Write the third angle.", "180 − 3x"], ["Write the fact.", "obtuse: 180 − 3x > 90"], ["Add 3x to both sides, then solve.", "90 > 3x, x < 30"]]},
     "ido": {"q": "A triangle has angles x, 2x and a third angle. The third angle is obtuse. Find the values of x.", "steps": ["Third angle: 180 − 3x", "180 − 3x > 90", "Add 3x: 180 > 90 + 3x, so x < 30"], "graph": T2},
     "wedo": {"q": "An isosceles triangle has two base angles of x. The top angle is acute. Find the values of x.", "steps": ["Top angle: 180 − 2x", "180 − 2x < 90", "Add 2x: 180 < 90 + 2x, so x > 45"]}},
    {"change": "angles on a line.",
     "method": {"title": "A straight line", "steps": [["The angles add to 180°.", "x + y = 180"], ["Use the fact about one angle.", "x > 100"], ["Say what that means for the other.", "y < 80"]]},
     "ido": {"q": "Angles x and y lie on a straight line, and x is more than 100°. What can you say about y?", "steps": ["x + y = 180", "x > 100", "So y < 80"]},
     "wedo": {"q": "Two angles on a straight line are 3x and y. 3x is acute. What is the largest whole-number x?", "steps": ["Acute: 3x < 90", "x < 30", "Largest whole number: 29"]}}],
   "cloze": {"text": "An {acute} angle is less than 90°. An {obtuse} angle is between 90° and 180°. The angles in a triangle add up to {180}°.",
             "extra": ["360", "reflex", "right"]},
   "mcqs": [
    {"q": "Angle y is obtuse. Which inequality is true?", "opts": ["90 < y < 180", "0 < y < 90", "90 ≤ y ≤ 180", "y > 180"], "ans": "A",
     "why": ["✓ more than 90°, less than 180°", "That's acute", "90° is a right angle and 180° a straight line", "That's a reflex angle"], "notes": ""},
    {"q": "A triangle has angles x, 50° and a third angle. The third angle is acute. Which is the solution?", "opts": ["x > 40", "x < 40", "x > 130", "x < 90"], "ans": "A",
     "why": ["✓ 130 − x < 90, so 130 < 90 + x and x > 40", "The wrong side: try x = 20, the third angle is 110°", "Didn't subtract 90", "x being acute isn't the fact given"], "notes": ""}],
   "miscons": [
    {"who": "Zoe", "task": "A triangle has angles x, 2x and a third angle that is obtuse. Find the values of x.",
     "lines": ["Third angle: 180 − 3x", "180 − 3x < 90", "So x > 30"], "wrong": 1,
     "why": "Obtuse means more than 90°, so 180 − 3x > 90. Zoe's set says the third angle is acute.",
     "fix": ["Third angle: 180 − 3x", "180 − 3x > 90", "Add 3x: 90 > 3x, so x < 30"], "notes": "Test x = 40: the third angle is 60°, acute, so Zoe's set is wrong."}],
   "activity": {"title": "Angles", "mins": 7,
    "tiers": {"green": [
       {"q": "The triangle's angles are x, 2x and a third angle. Which expression is the third angle: 180 − 3x, 180 − 2x, 3x − 180 or 90 − 3x?", "a": "180 − 3x"},
       {"q": "An angle of 3x is acute. Write and solve an inequality for x.", "a": "3x < 90, so x < 30"},
       {"q": "An angle of (x + 40)° is obtuse. What is the smallest whole-number value of x?", "a": "51"},
       {"q": "Write ‘angle y is at most 60°’ as an inequality.", "a": "y ≤ 60"},
       {"q": "Angles x and y lie on a straight line. x is more than 100°. Write an inequality for y.", "a": "y < 80"}],
     "yellow": [
       {"q": "A triangle has angles x, 2x and a third angle. The third angle is obtuse. Solve for x.", "a": "180 − 3x > 90, so x < 30"},
       {"q": "Two angles on a straight line are 3x and y. 3x is acute. What is the largest whole-number x?", "a": "29"},
       {"q": "A triangle has angles x, x + 10 and a third angle. The third angle is more than 60°. Solve for x.", "a": "170 − 2x > 60, so x < 55"},
       {"q": "An isosceles triangle has base angles of x. The top angle is acute. Solve for x.", "a": "180 − 2x < 90, so x > 45"},
       {"q": "Two angles of a triangle are 2x and 3x. The third angle is at least 30°. Solve for x.", "a": "180 − 5x ≥ 30, so x ≤ 30"}],
     "red": [
       {"q": "A triangle has angles x, 3x and a third angle. All three are acute. Find the values of x.", "a": "22.5 < x < 30"},
       {"q": "Angles on a straight line are (2x + 10)° and y. y is acute. Find the smallest whole-number x.", "a": "41"},
       {"q": "An isosceles triangle has top angle 4x. Each base angle is more than 50°. Solve for x.", "a": "90 − 2x > 50, so x < 20"},
       {"q": "Two angles of a triangle are 40° and x. The third angle is obtuse. Find the values of x.", "a": "0 < x < 50"},
       {"q": "Angles around a point are 3x, 2x and an angle of more than 100°. Solve for x.", "a": "360 − 5x > 100, so x < 52"}]},
    "graph": {"tier": "green", **T2}},
   "problem": {"title": "The garden pen",
    "context": "Ella has 40 m of fencing for a rectangular pen. The pen's length is 4 m more than its width, w metres.",
    "question": "(a) Which inequality must w satisfy? (b) What is the greatest whole-number width? (c) The area is w(w + 4). What is the largest area with a whole-number width?",
    "think": ["The fencing goes all the way round: add all four sides.", "‘40 m of fencing’ means the perimeter is at most 40.", "Use your answer to (b) for the area."],
    "graph": rect("w", "w + 4", 6, 2.6),
    "answer": ["(a) The perimeter is at most 40: 2(w + w + 4) ≤ 40, so 4w + 8 ≤ 40.", "(b) Solve it: 4w ≤ 32, so w ≤ 8. The greatest width is 8 m.", "(c) With w = 8: 8 × 12 = 96 m²."],
    "notes": "A smaller width gives a smaller area here, so the greatest width gives the largest area."},
   "hinge": {"q": "A triangle has angles x, 4x and a third angle that is obtuse. Which inequality is right?", "opts": ["180 − 5x > 90", "180 − 5x < 90", "5x > 90", "180 − 4x > 90"], "ans": "A", "fs": "30",
    "why": ["✓ third angle 180 − 5x, obtuse means > 90", "That says acute", "That's x + 4x, not the third angle", "Left out the x"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "A square has side x cm. Its perimeter is more than 28 cm. Solve 4x > 28.", "x > 7", ["4x > 28", "÷ 4", "x > 7"],
        tw("A square has side x cm. Its perimeter is less than 36 cm. Solve 4x < 36.", "x < 9", ["4x < 36", "÷ 4", "x < 9"])),
   item("LO1", "Write ‘x is no more than 12’ as an inequality.", "x ≤ 12", ["no more than: the number or less", "≤", "x ≤ 12"],
        tw("Write ‘y is at least 5’ as an inequality.", "y ≥ 5", ["at least: the number or more", "≥", "y ≥ 5"])),
   item("LO1", "Use the diagram. The rectangle is x cm by 4 cm, and its perimeter is at most 30 cm. Write and solve an inequality.", "2x + 8 ≤ 30, so x ≤ 11", ["Perimeter: 2x + 8", "2x + 8 ≤ 30", "2x ≤ 22, x ≤ 11"],
        tw("Use the diagram. The rectangle is x cm by 6 cm, and its perimeter is at least 32 cm. Write and solve an inequality.", "2x + 12 ≥ 32, so x ≥ 10", ["Perimeter: 2x + 12", "2x + 12 ≥ 32", "x ≥ 10"], graph=rect("x cm", "6 cm")),
        graph=rect("x cm", "4 cm")),
   item("LO2", "An angle of 2x is acute. Write and solve an inequality for x.", "2x < 90, so x < 45", ["Acute: less than 90°", "2x < 90", "x < 45"],
        tw("An angle of 4x is acute. Write and solve an inequality for x.", "4x < 90, so x < 22.5", ["4x < 90", "÷ 4", "x < 22.5"])),
   item("LO2", "Angles x and y lie on a straight line. y is less than 70°. Write an inequality for x.", "x > 110", ["x + y = 180", "y < 70", "x > 110"],
        tw("Angles x and y lie on a straight line. y is more than 130°. Write an inequality for x.", "x < 50", ["x + y = 180", "y > 130", "x < 50"]))],
  "silver": [
   item("LO1", "A triangle has sides x, 2x and x + 5. Its perimeter is less than 33. Write and solve an inequality.", "4x + 5 < 33, so x < 7", ["Perimeter: 4x + 5", "4x + 5 < 33", "4x < 28, x < 7"],
        tw("A triangle has sides x, x + 1 and 3x. Its perimeter is at least 21. Write and solve an inequality.", "5x + 1 ≥ 21, so x ≥ 4", ["5x + 1", "5x + 1 ≥ 21", "x ≥ 4"])),
   item("LO1", "A rectangle's length is twice its width w. Its perimeter is at most 54 cm. What is the greatest whole-number width?", "9 cm, because 6w ≤ 54", ["Perimeter: w + 2w + w + 2w = 6w", "6w ≤ 54", "w ≤ 9"],
        tw("A rectangle's length is 3 times its width w. Its perimeter is less than 56 cm. What is the greatest whole-number width?", "6 cm, because 8w < 56", ["8w < 56", "w < 7", "6"])),
   item("LO2", "A triangle has angles x, 3x and a third angle. The third angle is obtuse. Solve for x.", "180 − 4x > 90, so x < 22.5", ["Third angle: 180 − 4x", "180 − 4x > 90", "90 > 4x, x < 22.5"],
        tw("A triangle has angles x, 2x and a third angle. The third angle is acute. Solve for x.", "180 − 3x < 90, so x > 30", ["180 − 3x", "180 − 3x < 90", "x > 30"])),
   item("LO2", "An isosceles triangle has base angles of x each. The top angle is obtuse. Solve for x.", "180 − 2x > 90, so x < 45", ["Top angle: 180 − 2x", "180 − 2x > 90", "90 > 2x, x < 45"],
        tw("An isosceles triangle has base angles of x each. The top angle is acute. Solve for x.", "180 − 2x < 90, so x > 45", ["180 − 2x", "< 90", "x > 45"])),
   item("LO2", "Two angles are 2x and x + 30. For which values of x is 2x the bigger angle?", "x > 30, because 2x > x + 30 gives x > 30", ["2x > x + 30", "Take x off both sides", "x > 30"],
        tw("Two angles are 3x and x + 40. For which values of x is 3x the bigger angle?", "x > 20", ["3x > x + 40", "2x > 40", "x > 20"]))],
  "gold": [
   item("LO1", "A triangle has sides 5 cm, 9 cm and x cm. Each side is shorter than the other two added together. List the possible whole-number values of x.", "5, 6, 7, 8, 9, 10, 11, 12, 13, because 4 < x < 14",
        ["x < 5 + 9, so x < 14", "9 < 5 + x, so x > 4", "5, 6, …, 13"],
        tw("A triangle has sides 3 cm, 8 cm and x cm. List the possible whole-number values of x.", "6, 7, 8, 9, 10, because 5 < x < 11", ["x < 11", "8 < 3 + x, x > 5", "6, 7, 8, 9, 10"])),
   item("LO1", "A rectangle is (x + 2) cm by (x − 1) cm. Its perimeter is more than 18 cm and less than 30 cm. Find the possible whole-number values of x.", "5, 6", ["Perimeter: 4x + 2", "18 < 4x + 2 < 30", "4 < x < 7: x = 5 or 6"],
        tw("A rectangle is (x + 3) cm by x cm. Its perimeter is more than 26 cm and less than 42 cm. Find the possible whole-number values of x.", "6, 7, 8", ["4x + 6", "26 < 4x + 6 < 42", "5 < x < 9"])),
   item("LO2", "A triangle has angles x, 3x and a third angle. All three angles are acute. Find the values of x.", "22.5 < x < 30", ["3x < 90: x < 30", "180 − 4x < 90: x > 22.5", "22.5 < x < 30"],
        tw("A triangle has angles x, 2x and a third angle. All three are acute. Find the values of x.", "30 < x < 45", ["2x < 90: x < 45", "180 − 3x < 90: x > 30", "30 < x < 45"])),
   item("LO2", "Ravi says: ‘A triangle with angles x and 2x has an obtuse third angle when x > 30.’ Is he right? Explain.", "No: 180 − 3x > 90 gives x < 30. For example, x = 40 gives a third angle of 60°, which is acute.",
        ["Third angle: 180 − 3x", "Obtuse: 180 − 3x > 90, so x < 30", "Test x = 40: 60°, acute, so Ravi is wrong"],
        tw("Mia says: ‘A triangle with angles x and 4x has an obtuse third angle when x < 18.’ Is she right?", "Yes: 180 − 5x > 90 gives x < 18", ["180 − 5x > 90", "90 > 5x", "x < 18: Mia is right"])),
   item("LO1", "A field is x metres by (x + 20) metres. Fencing costs £4 a metre, and the budget is at most £800. What is the greatest whole-number value of x?", "40", ["Perimeter: 4x + 40", "4(4x + 40) ≤ 800", "16x ≤ 640, x ≤ 40"],
        tw("A field is x metres by 2x metres. Fencing costs £6 a metre, and the budget is at most £540. What is the greatest whole-number value of x?", "15", ["Perimeter: 6x", "36x ≤ 540", "x ≤ 15"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A rectangle is x cm by 7 cm. Its perimeter is less than 34 cm. Write and solve an inequality.", "a": "2x + 14 < 34, so x < 10"},
           {"q": "A triangle has angles x, 2x and a third angle. The third angle is obtuse. Solve for x.", "a": "180 − 3x > 90, so x < 30"}],
 "exitB": [{"q": "A square has side (x + 2) cm. Its perimeter is at least 40 cm. Solve for x.", "a": "4(x + 2) ≥ 40, so x ≥ 8"},
           {"q": "An isosceles triangle has base angles of x. The top angle is acute. Solve for x.", "a": "180 − 2x < 90, so x > 45"}],
 "plenary": {"q": "Which words in a question tell you which inequality symbol to use?",
   "follow": "Next lesson: forming and solving inequalities with bar models, including x on both sides.",
   "graph": tbl(["words", "symbol"], [["less than, shorter than", "<"], ["at most, no more than", "≤"], ["more than, longer than", ">"], ["at least, no less than", "≥"]], widths=[9, 4]),
   "notes": "Acute: less than 90°. Obtuse: more than 90° and less than 180°."},
}
save(Ld, "u3-l5")
