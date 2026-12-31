# Builds u3-l8.json: Year 8 Unit 3 Lesson 8, Manipulating inequalities and equations (written methods; multiplying by a negative)
import sys; sys.path.insert(0, "/home/claude/web/u3lib")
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
R_ = lambda L, sym, R, want: S_(lambda x: L(x) - R(x), sym, want)

# ---------- checks ----------
# Do Now
assert 12 + 4 == 16 and 15 * 5 - 2 == 73 and 7 * 8 - 5 == 51; R_(lambda x: 2 * (x - 3), "≥", lambda x: 8, (7, "≥"))
# cycle 1: equations and inequalities
R_(lambda x: 5 * x - 3, "<", lambda x: 2 * x + 9, (4, "<")); assert 5 * 4 - 3 == 2 * 4 + 9            # concept, I do 1
R_(lambda x: 7 * x + 2, "≥", lambda x: 3 * x + 18, (4, "≥"))
R_(lambda x: 3 * (2 * x + 1), ">", lambda x: 2 * x + 15, (3, ">")); R_(lambda x: 2 * (x + 5), "≤", lambda x: 4 * (x - 1), (7, "≥"))
R_(lambda x: (x + 4) / 3, "<", lambda x: x - 2, (5, ">")); R_(lambda x: (2 * x + 1) / 3, "≥", lambda x: x - 1, (4, "≤"))
R_(lambda x: 4 * x + 5, "≤", lambda x: x + 17, (4, "≤")); R_(lambda x: 2 * (x - 1), ">", lambda x: x + 4, (6, ">"))   # mcqs
R_(lambda x: 6 * x - 4, ">", lambda x: 2 * x + 8, (3, ">"))                                                 # misconception
R_(lambda x: 3 * x + 1, "<", lambda x: x + 9, (4, "<")); R_(lambda x: 5 * x - 2, "≥", lambda x: 2 * x + 7, (3, "≥")); R_(lambda x: 4 * x + 3, ">", lambda x: x + 15, (4, ">"))
R_(lambda x: 2 * (x + 3), ">", lambda x: x + 10, (4, ">")); R_(lambda x: 6 * x, "≤", lambda x: 2 * x + 20, (5, "≤"))
R_(lambda x: 7 * x - 5, ">", lambda x: 3 * x + 11, (4, ">")); R_(lambda x: 3 * (x - 2), "≤", lambda x: x + 4, (5, "≤")); R_(lambda x: 4 * (x + 1), "≥", lambda x: 2 * (x + 7), (5, "≥"))
R_(lambda x: x + 13, ">", lambda x: 3 * x + 5, (4, "<")); R_(lambda x: (x + 6) / 2, "<", lambda x: x, (6, ">"))
R_(lambda x: 5 * (x - 1), "<", lambda x: 3 * (x + 1), (4, "<")); R_(lambda x: (2 * x + 5) / 3, "≥", lambda x: x - 1, (8, "≤"))
assert [x for x in range(-50, 50) if 2 * x + 3 > 7 and 3 * x - 1 <= x + 9] == [3, 4, 5]
R_(lambda x: 0.5 * x + 3, ">", lambda x: 2 * x - 6, (6, "<")); R_(lambda x: 3 * (2 * x - 1), "≤", lambda x: 2 * (x + 4) + 1, (3, "≤"))
R_(lambda x: 5 * x - 1, "≥", lambda x: 2 * x + 11, (4, "≥"))                                               # hinge 1
# cycle 2: multiplying or dividing by a negative
assert -4 < -2 and 4 > 2; S_(lambda x: -2 * x - 6, ">", (-3, "<")); assert -2 * -4 > 6                    # concept
S_(lambda x: -3 * x - 12, "≤", (-4, "≥"))
S_(lambda x: 10 - 3 * x - 4, "≥", (2, "≤")); S_(lambda x: 5 - 2 * x - 11, "<", (-3, ">"))
R_(lambda x: 8 - x, ">", lambda x: 2 * x - 1, (3, "<"))
S_(lambda x: -4 * x - 20, "<", (-5, ">"))                                                                  # mcq 1
S_(lambda x: 7 - 2 * x - 1, ">", (3, "<")); assert not (7 - 2 * 4 > 1)                                     # misconception
assert -4 < -2; S_(lambda x: -2 * x - 8, ">", (-4, "<")); S_(lambda x: -3 * x - 15, "≤", (-5, "≥")); S_(lambda x: -x - 6, "<", (-6, ">")); S_(lambda x: x / -2 - 3, "≥", (-6, "≤"))
S_(lambda x: 10 - 2 * x - 4, ">", (3, "<")); S_(lambda x: 5 - 3 * x - 20, "≤", (-5, "≥")); S_(lambda x: 12 - 4 * x, "<", (3, ">")); R_(lambda x: 7 - x, "≥", lambda x: 2 * x + 1, (2, "≤")); R_(lambda x: 3 - 2 * x, ">", lambda x: x + 9, (-2, "<"))
R_(lambda x: 4 - 3 * x, "≥", lambda x: 2 * x - 11, (3, "≤")); R_(lambda x: 2 * (5 - x), "<", lambda x: 3 * x + 5, (1, ">")); S_(lambda x: (6 - x) / 2 - 4, ">", (-2, "<"))
assert max(x for x in range(-50, 50) if 9 - 2 * x > 1) == 3; S_(lambda x: -3 * (x + 2) - 9, "≤", (-5, "≥"))
S_(lambda t: 25 - 4 * t - 5, "<", (5, ">")); assert min(t for t in range(0, 50) if 25 - 4 * t < 5) == 6     # problem
S_(lambda x: 8 - 2 * x - 2, "<", (3, ">"))                                                                 # hinge 2
# practice
R_(lambda x: 4 * x + 2, ">", lambda x: x + 11, (3, ">")); R_(lambda x: 5 * x + 1, ">", lambda x: 2 * x + 13, (4, ">"))
R_(lambda x: 3 * x - 4, "<", lambda x: x + 6, (5, "<")); R_(lambda x: 4 * x + 1, "≥", lambda x: 2 * x + 9, (4, "≥"))
S_(lambda x: -2 * x - 10, "<", (-5, ">")); S_(lambda x: -5 * x - 15, "≥", (-3, "≤")); assert -10 < -6 and 3 > -12
S_(lambda x: 9 - x - 4, ">", (5, "<")); S_(lambda x: 6 - x - 1, "≤", (5, "≥"))
R_(lambda x: 3 * (x + 4), "≤", lambda x: 5 * x + 2, (5, "≥")); R_(lambda x: 2 * (x + 7), "≤", lambda x: 4 * x + 4, (5, "≥"))
R_(lambda x: (x + 9) / 2, ">", lambda x: x + 2, (5, "<")); R_(lambda x: (x + 10) / 3, "≥", lambda x: x - 2, (8, "≤"))
S_(lambda x: 11 - 3 * x - 2, "≥", (3, "≤")); S_(lambda x: 14 - 4 * x - 2, "<", (3, ">"))
R_(lambda x: 12 - 2 * x, ">", lambda x: x + 3, (3, "<")); R_(lambda x: 10 - x, "≤", lambda x: x + 4, (3, "≥"))
assert max(x for x in range(-50, 50) if 15 - 2 * x > 4) == 5 and max(x for x in range(-50, 50) if 20 - 3 * x >= 5) == 5
R_(lambda x: 4 * (x - 2) - 3 * (x - 5), ">", lambda x: 10, (3, ">")); R_(lambda x: 5 * (x + 1) - 2 * (x - 3), "≤", lambda x: 26, (5, "≤"))
assert [x for x in range(-50, 50) if 5 - 2 * x < 1 and 3 * x - 4 <= 11] == [3, 4, 5] and [x for x in range(-50, 50) if 8 - x > 3 and 2 * x + 1 >= 5] == [2, 3, 4]
assert -3 > -7 and 2 > -3
assert 2 * 4 + 3 == 3 * 4 - 1 and not (2 * 4 + 3 < 3 * 4 - 1) and 4 * 4 - 2 == 2 * 4 + 6
assert min(t for t in range(0, 50) if 30 - 3 * t < 10) == 7 and min(t for t in range(0, 50) if 50 - 4 * t < 18) == 9
# exit tickets
R_(lambda x: 6 * x - 1, ">", lambda x: 2 * x + 11, (3, ">")); S_(lambda x: 13 - 3 * x - 4, "≤", (3, "≥")); R_(lambda x: 5 * x + 2, "≤", lambda x: 2 * x + 14, (4, "≤")); S_(lambda x: 9 - 2 * x - 3, ">", (3, "<"))

STEPS = tbl(["", "equation", "inequality"], [["start", "5x − 3 = 2x + 9", "5x − 3 < 2x + 9"], ["− 2x", "3x − 3 = 9", "3x − 3 < 9"], ["+ 3", "3x = 12", "3x < 12"], ["÷ 3", "x = 4", "x < 4"]], widths=[3, 6, 6])
NEGL = inl(-5, 5, dots=[4, 2, -4, -2], marks=[(4, "4"), (2, "2"), (-4, "−4"), (-2, "−2")])
COOL = tbl(["t (minutes)", "0", "1", "2", "3"], [["25 − 4t (°C)", "25", "21", "17", "13"]], widths=[6, 2, 2, 2, 2])

Ld = {
 "id": "U3-L8", "unit": "Year 8 · Forming and solving inequalities", "title": "Manipulating inequalities and equations",
 "objectives": [
  {"n": "1", "short": "Written methods", "head": "Equations and inequalities",
   "text": "I can solve an inequality with x on both sides, including brackets and division, using the same steps as an equation.",
   "pos": "Be able to manipulate written inequalities; be able to form and solve inequalities with unknowns on both sides; experience the similarities and differences between solving equations and inequalities", "cycle": "Part 1"},
  {"n": "2", "short": "Negative numbers", "head": "Multiplying or dividing by a negative",
   "text": "I know that multiplying or dividing both sides by a negative number reverses the symbol, and I can solve inequalities like 10 − 3x ≥ 4.",
   "pos": "Understand the treatment of the inequality relationship when multiplying an inequality by a negative coefficient", "cycle": "Part 2"}],
 "timing": TIMING("equations and inequalities", "multiplying or dividing by a negative"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Equations with x on both sides", "remind": "Take the smaller x term off both sides, then solve.", "eg": "5x − 3 = 2x + 9: 3x = 12, x = 4"},
  {"title": "Negative numbers on a number line", "remind": "The further left, the smaller: −4 < −2.", "eg": "−4 is left of −2, so −4 < −2"},
  {"title": "Solving inequalities", "remind": "Adding, subtracting and dividing by a positive number keep the symbol.", "eg": "3x + 2 < 17: x < 5"}],
 "explore": {"title": "the order keeper",
  "intro": "A guided investigation, then free play. Two numbers sit on a number line, the bigger one to the right. Do the same thing to both, predict whether the symbol stays or turns round, then check.",
  "prompts": ["Which changes keep the bigger number on the right?", "What does multiplying by −1 do to the order?", "Why does dividing by a negative turn the symbol round too?", "How can you solve 10 − 3x ≥ 4 without dividing by a negative?"]},
 "keywords": [KW["equation"], KW["solution set"], KW["inverse operation"], KW["negative coefficient"], KW["reverse"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L7 Bar model inequalities", "q": "3x > 12. Complete: 3x + 4 > ?", "a": "16"},
  {"tag": "LAST WEEK · Y8 U3 L4 Solving inequalities", "q": "Solve 2(x − 3) ≥ 8.", "a": "x ≥ 7"},
  {"tag": "LAST MONTH · Y8 U1 L8 Position-to-term rules", "q": "Find the 15th term of 5n − 2.", "a": "5 × 15 − 2 = 73"},
  {"tag": "LAST YEAR · Y7 U4 L4 Unknowns in written calculations", "q": "Find the missing number: 7 × ? − 5 = 51.", "a": "8"}],
 "cycles": [
  {"short": "Written methods", "title": "Equations and inequalities", "los": "Objective 1", "sectionAnim": "same",
   "concept": {"title": "The same steps",
    "points": ["5x − 3 = 2x + 9 and 5x − 3 < 2x + 9 are solved with the same steps.",
               "Take 2x off both sides, then add 3: 3x = 12, or 3x < 12.",
               "Divide by 3: x = 4 is one value. x < 4 is a set of values."],
    "key": "The same steps: an equation gives one value, an inequality a set",
    "graph": STEPS,
    "notes": "Every step here keeps the symbol: adding, subtracting, and dividing by a positive number."},
   "pairs": [
    {"change": "x on both sides.",
     "method": {"title": "x on both sides", "steps": [["Take the smaller x term off both sides.", "3x − 3 < 9"], ["Undo the number.", "3x < 12"], ["Divide by the coefficient.", "x < 4"]]},
     "ido": {"q": "Solve 5x − 3 < 2x + 9.", "steps": ["Take 2x off both sides: 3x − 3 < 9", "Add 3: 3x < 12", "Divide by 3: x < 4"]},
     "wedo": {"q": "Solve 7x + 2 ≥ 3x + 18.", "steps": ["Take 3x off both sides: 4x + 2 ≥ 18", "Take 2 off: 4x ≥ 16", "Divide by 4: x ≥ 4"]}},
    {"change": "brackets.",
     "method": {"title": "Brackets", "steps": [["Expand the brackets.", "6x + 3 > 2x + 15"], ["Take the smaller x term off.", "4x + 3 > 15"], ["Solve.", "x > 3"]]},
     "ido": {"q": "Solve 3(2x + 1) > 2x + 15.", "steps": ["6x + 3 > 2x + 15", "4x + 3 > 15", "4x > 12, so x > 3"]},
     "wedo": {"q": "Solve 2(x + 5) ≤ 4(x − 1).", "steps": ["2x + 10 ≤ 4x − 4", "Take 2x off: 10 ≤ 2x − 4", "14 ≤ 2x, so x ≥ 7"]}},
    {"change": "a division.",
     "method": {"title": "Undo a division", "steps": [["Multiply both sides by the number you divide by.", "x + 4 < 3(x − 2)"], ["Expand and take the smaller x term off.", "10 < 2x"], ["Solve and read from the x side.", "x > 5"]]},
     "ido": {"q": "Solve (x + 4) ÷ 3 < x − 2.", "steps": ["Multiply by 3: x + 4 < 3x − 6", "Take x off: 4 < 2x − 6, so 10 < 2x", "5 < x, so x > 5"]},
     "wedo": {"q": "Solve (2x + 1) ÷ 3 ≥ x − 1.", "steps": ["Multiply by 3: 2x + 1 ≥ 3x − 3", "Take 2x off: 1 ≥ x − 3", "4 ≥ x, so x ≤ 4"]}}],
   "cloze": {"text": "Solving an inequality uses the {same} steps as an equation. An equation's solution is one {value}; an inequality's solution is a {set} of values.",
             "extra": ["different", "line", "graph"]},
   "mcqs": [
    {"q": "Solve 4x + 5 ≤ x + 17.", "opts": ["x ≤ 4", "x ≥ 4", "x ≤ 12", "x ≤ 22 ÷ 3"], "ans": "A",
     "why": ["✓ 3x + 5 ≤ 17, so 3x ≤ 12", "Dividing by a positive number keeps the symbol", "Didn't divide by 3", "Added 5 instead of taking it off"], "notes": ""},
    {"q": "Solve 2(x − 1) > x + 4.", "opts": ["x > 6", "x > 5", "x > 2", "x < 6"], "ans": "A",
     "why": ["✓ 2x − 2 > x + 4, so x > 6", "Multiplied only the x by 2: 2x − 1", "Took 2 off instead of adding 2", "The symbol doesn't turn round"], "notes": ""}],
   "miscons": [
    {"who": "Ella", "task": "Solve 6x − 4 > 2x + 8.",
     "lines": ["4x − 4 > 8", "4x > 4", "x > 1"], "wrong": 1,
     "why": "Undo − 4 by adding 4 to both sides: 4x > 12.",
     "fix": ["4x − 4 > 8", "4x > 12", "x > 3"], "notes": "Check x = 2, which is in Ella's answer: 8 > 12 is false."}],
   "activity": {"title": "Written methods", "mins": 7,
    "tiers": {"green": [
       {"q": "Solve 3x + 1 < x + 9.", "a": "x < 4"},
       {"q": "Solve 5x − 2 ≥ 2x + 7.", "a": "x ≥ 3"},
       {"q": "Solve 4x + 3 = x + 15, then 4x + 3 > x + 15.", "a": "x = 4, then x > 4"},
       {"q": "Solve 2(x + 3) > x + 10.", "a": "x > 4"},
       {"q": "Solve 6x ≤ 2x + 20.", "a": "x ≤ 5"}],
     "yellow": [
       {"q": "Solve 7x − 5 > 3x + 11.", "a": "x > 4"},
       {"q": "Solve 3(x − 2) ≤ x + 4.", "a": "x ≤ 5"},
       {"q": "Solve 4(x + 1) ≥ 2(x + 7).", "a": "x ≥ 5"},
       {"q": "Solve x + 13 > 3x + 5.", "a": "x < 4"},
       {"q": "Solve (x + 6) ÷ 2 < x.", "a": "x > 6"}],
     "red": [
       {"q": "Solve 5(x − 1) < 3(x + 1).", "a": "x < 4"},
       {"q": "Solve (2x + 5) ÷ 3 ≥ x − 1.", "a": "x ≤ 8"},
       {"q": "x is an integer, 2x + 3 > 7 and 3x − 1 ≤ x + 9. How many values can x take?", "a": "3: they are 3, 4 and 5"},
       {"q": "Solve 0.5x + 3 > 2x − 6.", "a": "x < 6"},
       {"q": "Solve 3(2x − 1) ≤ 2(x + 4) + 1.", "a": "x ≤ 3"}]},
    "graph": {"tier": "green", **STEPS}},
   "hinge": {"q": "Solve 5x − 1 ≥ 2x + 11.", "opts": ["x ≥ 4", "x ≥ 10 ÷ 3", "x ≤ 4", "x ≥ 12"], "ans": "A", "fs": "30",
    "why": ["✓ 3x − 1 ≥ 11, so 3x ≥ 12", "Took 1 off instead of adding it", "Dividing by a positive number keeps the symbol", "Didn't divide by 3"], "notes": ""}},
  {"short": "Negative numbers", "title": "Multiplying or dividing by a negative", "los": "Objective 2", "sectionAnim": "neg",
   "concept": {"title": "The order turns round",
    "points": ["4 > 2. Multiply both by −1: −4 and −2. On a number line −4 is left of −2, so −4 < −2.",
               "Multiplying or dividing both sides by a negative number reverses the symbol.",
               "So −2x > 6 gives x < −3. Check x = −4: 8 > 6, true."],
    "key": "× or ÷ by a negative number: reverse the symbol",
    "graph": NEGL,
    "notes": "Adding or subtracting a negative number doesn't reverse it: only multiplying or dividing by one."},
   "pairs": [
    {"change": "dividing by a negative.",
     "method": {"title": "Divide by a negative", "steps": [["Divide both sides by the negative number.", "÷ (−2)"], ["Reverse the symbol.", "> becomes <"], ["Check a value.", "x = −4: 8 > 6 ✓"]]},
     "ido": {"q": "Solve −2x > 6.", "steps": ["÷ (−2) reverses >", "x < −3", "Check x = −4: 8 > 6 ✓"]},
     "wedo": {"q": "Solve −3x ≤ 12.", "steps": ["÷ (−3) reverses ≤", "x ≥ −4", "Check x = 0: 0 ≤ 12 ✓"]}},
    {"change": "two steps.",
     "method": {"title": "A negative coefficient", "steps": [["Take 10 off both sides.", "−3x ≥ −6"], ["Divide by the negative and reverse.", "x ≤ 2"], ["Check a value.", "x = 0: 10 ≥ 4 ✓"]]},
     "ido": {"q": "Solve 10 − 3x ≥ 4.", "steps": ["Take 10 off both sides: −3x ≥ −6", "÷ (−3) reverses ≥: x ≤ 2", "Check x = 0: 10 ≥ 4 ✓"]},
     "wedo": {"q": "Solve 5 − 2x < 11.", "steps": ["Take 5 off: −2x < 6", "÷ (−2) reverses <: x > −3", "Check x = 0: 5 < 11 ✓"]}},
    {"change": "the other way.",
     "method": {"title": "Keep x positive", "steps": [["Add the x term to both sides.", "10 ≥ 4 + 3x"], ["Solve.", "6 ≥ 3x, so 2 ≥ x"], ["Read from the x side.", "x ≤ 2: the same answer"]]},
     "ido": {"q": "Solve 10 − 3x ≥ 4 by adding 3x to both sides.", "steps": ["10 ≥ 4 + 3x", "6 ≥ 3x, so 2 ≥ x", "x ≤ 2"]},
     "wedo": {"q": "Solve 8 − x > 2x − 1 by adding x to both sides.", "steps": ["8 > 3x − 1", "9 > 3x, so 3 > x", "x < 3"]}}],
   "cloze": {"text": "Multiplying or dividing both sides by a {negative} number {reverses} the inequality symbol. Adding or subtracting never changes it.",
             "extra": ["positive", "keeps", "zero"]},
   "mcqs": [
    {"q": "Solve −4x < 20.", "opts": ["x > −5", "x < −5", "x > 5", "x < 5"], "ans": "A",
     "why": ["✓ ÷ (−4) reverses <", "Dividing by −4 reverses the symbol", "20 ÷ (−4) = −5, not 5", "Both the number and the symbol are wrong"], "notes": ""},
    {"q": "Which step reverses the inequality symbol?", "opts": ["÷ (−3)", "− 3", "× 3", "+ (−3)"], "ans": "A",
     "why": ["✓ dividing by a negative number", "Subtracting never changes the symbol", "Multiplying by a positive number keeps it", "Adding −3 is the same as subtracting 3"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Solve 7 − 2x > 1.",
     "lines": ["−2x > −6", "x > 3"], "wrong": 1,
     "why": "Dividing both sides by −2 reverses the symbol: x < 3.",
     "fix": ["−2x > −6", "÷ (−2): x < 3", "Check x = 0: 7 > 1 ✓"], "notes": "Leo's x = 4 gives 7 − 8 = −1, and −1 > 1 is false."}],
   "activity": {"title": "Negative numbers", "mins": 7,
    "tiers": {"green": [
       {"q": "4 > 2. Multiply both sides by −1. Which symbol goes between −4 and −2?", "a": "<"},
       {"q": "Solve −2x > 8.", "a": "x < −4"},
       {"q": "Solve −3x ≤ 15.", "a": "x ≥ −5"},
       {"q": "Solve −x < 6.", "a": "x > −6"},
       {"q": "Solve x ÷ (−2) ≥ 3.", "a": "x ≤ −6"}],
     "yellow": [
       {"q": "Solve 10 − 2x > 4.", "a": "x < 3"},
       {"q": "Solve 5 − 3x ≤ 20.", "a": "x ≥ −5"},
       {"q": "Solve 12 − 4x < 0.", "a": "x > 3"},
       {"q": "Solve 7 − x ≥ 2x + 1.", "a": "x ≤ 2"},
       {"q": "Solve 3 − 2x > x + 9.", "a": "x < −2"}],
     "red": [
       {"q": "Solve 4 − 3x ≥ 2x − 11.", "a": "x ≤ 3"},
       {"q": "Solve 2(5 − x) < 3x + 5.", "a": "x > 1"},
       {"q": "Solve (6 − x) ÷ 2 > 4.", "a": "x < −2"},
       {"q": "x is an integer and 9 − 2x > 1. What is the largest value x can take?", "a": "3"},
       {"q": "Solve −3(x + 2) ≤ 9.", "a": "x ≥ −5"}]},
    "graph": {"tier": "green", **NEGL}},
   "problem": {"title": "The cooling drink",
    "context": "A drink is at 25 °C. It cools by 4 °C every minute, so after t minutes its temperature is 25 − 4t °C.",
    "question": "(a) Which inequality shows when the drink is below 5 °C? (b) Solve it. (c) After how many whole minutes is the drink first below 5 °C?",
    "think": ["Below 5 °C: the temperature is less than 5.", "Take 25 off both sides, then divide by −4: reverse the symbol.", "t must be a whole number bigger than the boundary."],
    "graph": COOL,
    "answer": ["(a) The inequality is 25 − 4t < 5.", "(b) Take 25 off both sides: −4t < −20. Divide by −4 and reverse: t > 5.", "(c) At 5 minutes it is exactly 5 °C, so the first whole minute below 5 °C is 6 minutes (1 °C)."],
    "notes": "Check (b) with t = 6: 25 − 24 = 1 < 5 ✓."},
   "hinge": {"q": "Solve 8 − 2x < 2.", "opts": ["x > 3", "x < 3", "x > −3", "x < 5"], "ans": "A", "fs": "30",
    "why": ["✓ −2x < −6, and ÷ (−2) reverses <", "Divide by −2: reverse the symbol", "−6 ÷ (−2) = 3, not −3", "Added 2 instead of taking 8 off"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Solve 4x + 2 > x + 11.", "x > 3", ["Take x off: 3x + 2 > 11", "3x > 9", "x > 3"],
        tw("Solve 5x + 1 > 2x + 13.", "x > 4", ["3x + 1 > 13", "3x > 12", "x > 4"])),
   item("LO1", "Solve 3x − 4 = x + 6 and 3x − 4 < x + 6. How are the answers different?", "x = 5, and x < 5: the equation has one value, the inequality a set", ["Same steps: 2x = 10 and 2x < 10", "x = 5", "x < 5, a set of values"],
        tw("Solve 4x + 1 = 2x + 9 and 4x + 1 ≥ 2x + 9.", "x = 4, and x ≥ 4", ["2x = 8 and 2x ≥ 8", "x = 4", "x ≥ 4"])),
   item("LO2", "Solve −2x < 10.", "x > −5", ["÷ (−2)", "Reverse the symbol", "x > −5"],
        tw("Solve −5x ≥ 15.", "x ≤ −3", ["÷ (−5)", "Reverse", "x ≤ −3"])),
   item("LO2", "5 > 3. Multiply both sides by −2. Use the number line to write the new inequality.", "−10 < −6", ["5 × (−2) = −10, 3 × (−2) = −6", "−10 is left of −6", "−10 < −6"],
        tw("−1 < 4. Multiply both sides by −3. Use the number line to write the new inequality.", "3 > −12", ["−1 × (−3) = 3, 4 × (−3) = −12", "3 is right of −12", "3 > −12"], graph=inl(-14, 6, step=2, dots=[-1, 4, 3, -12], marks=[(-1, "−1"), (4, "4")])),
        graph=inl(-12, 6, step=2, dots=[5, 3, -10, -6], marks=[(5, "5"), (3, "3")])),
   item("LO2", "Solve 9 − x > 4.", "x < 5", ["Take 9 off: −x > −5", "× (−1) reverses", "x < 5"],
        tw("Solve 6 − x ≤ 1.", "x ≥ 5", ["−x ≤ −5", "Reverse", "x ≥ 5"]))],
  "silver": [
   item("LO1", "Solve 3(x + 4) ≤ 5x + 2.", "x ≥ 5", ["3x + 12 ≤ 5x + 2", "Take 3x off: 12 ≤ 2x + 2", "10 ≤ 2x, so x ≥ 5"],
        tw("Solve 2(x + 7) ≤ 4x + 4.", "x ≥ 5", ["2x + 14 ≤ 4x + 4", "10 ≤ 2x", "x ≥ 5"])),
   item("LO1", "Solve (x + 9) ÷ 2 > x + 2.", "x < 5", ["Multiply by 2: x + 9 > 2x + 4", "Take x off: 9 > x + 4", "5 > x, so x < 5"],
        tw("Solve (x + 10) ÷ 3 ≥ x − 2.", "x ≤ 8", ["x + 10 ≥ 3x − 6", "16 ≥ 2x", "x ≤ 8"])),
   item("LO2", "Solve 11 − 3x ≥ 2.", "x ≤ 3", ["Take 11 off: −3x ≥ −9", "÷ (−3) reverses", "x ≤ 3"],
        tw("Solve 14 − 4x < 2.", "x > 3", ["−4x < −12", "÷ (−4) reverses", "x > 3"])),
   item("LO2", "Solve 12 − 2x > x + 3 in two ways: by dividing by a negative, and by adding 2x.", "x < 3 both ways", ["Take 12 and x off: −3x > −9, so x < 3", "Or add 2x: 12 > 3x + 3", "9 > 3x, so x < 3"],
        tw("Solve 10 − x ≤ x + 4 in two ways.", "x ≥ 3 both ways", ["−2x ≤ −6, so x ≥ 3", "10 ≤ 2x + 4", "x ≥ 3"])),
   item("LO2", "x is an integer and 15 − 2x > 4. What is the largest value x can take?", "5", ["−2x > −11", "x < 5.5", "5"],
        tw("x is an integer and 20 − 3x ≥ 5. What is the largest value x can take?", "5", ["−3x ≥ −15", "x ≤ 5", "5"]))],
  "gold": [
   item("LO1", "Solve 4(x − 2) − 3(x − 5) > 10.", "x > 3", ["4x − 8 − 3x + 15 > 10", "x + 7 > 10", "x > 3"],
        tw("Solve 5(x + 1) − 2(x − 3) ≤ 26.", "x ≤ 5", ["5x + 5 − 2x + 6 ≤ 26", "3x + 11 ≤ 26", "x ≤ 5"])),
   item("LO2", "Find the integers that satisfy both 5 − 2x < 1 and 3x − 4 ≤ 11.", "3, 4 and 5", ["5 − 2x < 1: x > 2", "3x − 4 ≤ 11: x ≤ 5", "3, 4, 5"],
        tw("Find the integers that satisfy both 8 − x > 3 and 2x + 1 ≥ 5.", "2, 3 and 4", ["x < 5", "x ≥ 2", "2, 3, 4"])),
   item("LO2", "Kim multiplies both sides of 3 < 7 by −1 and writes −3 < −7. Explain her mistake.", "−3 is to the right of −7, so −3 > −7: multiplying by a negative number reverses the symbol",
        ["−3 and −7 on a number line", "−3 is right of −7", "So −3 > −7"],
        tw("Ben divides both sides of −6 < 9 by −3 and writes 2 < −3. Explain his mistake.", "2 > −3: dividing by a negative number reverses the symbol", ["−6 ÷ (−3) = 2, 9 ÷ (−3) = −3", "2 is right of −3", "2 > −3"])),
   item("LO1", "Is the solution of 2x + 3 = 3x − 1 in the solution set of 2x + 3 < 3x − 1? Explain.", "No: the equation gives x = 4, and the inequality gives x > 4, which leaves 4 out",
        ["Equation: x = 4", "Inequality: 4 < x", "4 isn't more than 4"],
        tw("Is the solution of 4x − 2 = 2x + 6 in the solution set of 4x − 2 ≥ 2x + 6? Explain.", "Yes: x = 4, and x ≥ 4 includes 4", ["x = 4", "x ≥ 4", "≥ includes 4"])),
   item("LO2", "A drink at 30 °C cools by 3 °C a minute. After how many whole minutes is it first below 10 °C?", "7 minutes: after 6 minutes it is 12 °C, after 7 minutes 9 °C",
        ["30 − 3t < 10", "−3t < −20, so 3t > 20", "t = 6 gives 12 °C, t = 7 gives 9 °C: 7 minutes"],
        tw("A tank holds 50 litres and loses 4 litres a minute. After how many whole minutes does it first hold less than 18 litres?", "9 minutes, because 50 − 4t < 18 gives t > 8", ["50 − 4t < 18", "−4t < −32, so t > 8", "9 minutes"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 6x − 1 > 2x + 11.", "a": "x > 3"},
           {"q": "Solve 13 − 3x ≤ 4.", "a": "x ≥ 3"}],
 "exitB": [{"q": "Solve 5x + 2 ≤ 2x + 14.", "a": "x ≤ 4"},
           {"q": "Solve 9 − 2x > 3.", "a": "x < 3"}],
 "plenary": {"q": "How is solving an inequality like solving an equation, and when is it different?",
   "follow": "Next unit: linear graphs, including inequalities on a grid.",
   "graph": tbl(["step", "equation", "inequality"], [["+ or − the same", "same", "symbol stays"], ["× or ÷ by a positive", "same", "symbol stays"], ["× or ÷ by a negative", "same", "reverse the symbol"], ["the answer", "one value", "a set of values"]], widths=[7, 4, 6]),
   "notes": "That completes Unit 3."},
}
save(Ld, "u3-l8")
