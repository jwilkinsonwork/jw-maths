# Builds u3-l4.json: Year 8 Unit 3 Lesson 4, Solving inequalities (bar models and written methods)
import sys; sys.path.insert(0, "/home/claude/web/u3lib")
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
OPS = {">": lambda a, b: a > b, "≥": lambda a, b: a >= b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b}
def sol(f, sym):
    """the solution set of f(x) sym 0 for a linear f with a positive slope: (boundary, symbol); checked by testing either side"""
    k = f(1) - f(0); assert k > 0
    bnd = round(-f(0) / k, 9); bnd = int(bnd) if bnd == int(bnd) else bnd
    up = sym in ">≥"; assert OPS[sym](f(bnd + 0.01), 0) == up and OPS[sym](f(bnd - 0.01), 0) == (not up) and OPS[sym](f(bnd), 0) == (sym in "≤≥")
    return (bnd, sym)
def S_(f, sym, want): assert sol(f, sym) == want, (sol(f, sym), want)
def ibar(k, c, rhs, sym, top=True, xw=None):
    """a bar model of k·x + c against a bar of rhs: shorter for < and ≤, longer for > and ≥"""
    b = (rhs - c) / k
    w = xw if xw is not None else (b * (0.78 if sym in "<≤" else 1.25))
    left = [(w, "x", A1)] * k + ([(c, str(c), A4)] if c else [])
    lab = f"{'' if k == 1 else k}x{f' + {c}' if c else ''}"
    return bmod([(lab, left), (str(rhs), [(rhs, str(rhs), A3)])], top=f"{lab} {sym} {rhs}" if top else None)

# ---------- checks ----------
# Do Now
assert (2 * 1 + 1, 2 * 4 + 1) == (3, 9) and 3 * 9 - 7 == 20 and 4 * 25 + 3 == 103 and 51 == 3 * 17 and 57 == 3 * 19 and all(53 % d for d in range(2, 8))
# cycle 1: bar models
S_(lambda x: 3 * x + 2 - 17, "<", (5, "<"))                                         # concept
S_(lambda x: x + 6 - 10, ">", (4, ">")); S_(lambda x: x + 3 - 8, "≤", (5, "≤"))
S_(lambda x: 4 * x - 20, "<", (5, "<")); S_(lambda x: 3 * x - 18, "≥", (6, "≥"))
S_(lambda x: 2 * x + 5 - 13, "≥", (4, "≥"))
S_(lambda x: 5 * x + 1 - 26, "≤", (5, "≤"))                                         # mcq 2
S_(lambda x: 4 * x + 3 - 15, ">", (3, ">"))                                         # misconception
assert 12 - 4 == 8; S_(lambda x: 2 * x + 4 - 12, "<", (4, "<")); S_(lambda x: x + 7 - 11, "≥", (4, "≥")); S_(lambda x: 3 * x - 21, "<", (7, "<")); S_(lambda x: 5 * x - 30, "≥", (6, "≥"))
S_(lambda x: 3 * x + 5 - 20, ">", (5, ">")); S_(lambda x: 4 * x - 2 - 18, "≤", (5, "≤")); S_(lambda x: 2 * x + 9 - 10, "<", (0.5, "<")); S_(lambda x: 6 + 2 * x - 16, "≥", (5, "≥"))
assert [x for x in range(1, 20) if 3 * x + 1 < 14] == [1, 2, 3, 4]
S_(lambda x: 7 * x + 4 - 4, ">", (0, ">")); S_(lambda x: 5 * x + 3 - 28, "≤", (5, "≤")); S_(lambda x: 3 * x + 8 - 2, "≥", (-2, "≥")); assert max(x for x in range(-50, 50) if 2 * x + 5 < 20) == 7
S_(lambda p: 3 * p + 2 - 20, "≤", (6, "≤"))
S_(lambda x: 3 * x + 4 - 19, ">", (5, ">")); assert (19 - 4) == 15 and 19 + 4 == 23    # hinge 1
# cycle 2: written methods
S_(lambda x: 4 * x - 3 - 13, "≥", (4, "≥")); assert 4 * 5 - 3 == 17                  # concept
S_(lambda x: 5 * x + 2 - 27, "<", (5, "<"))
S_(lambda x: 2 * (x + 3) - 14, "<", (4, "<")); S_(lambda x: 3 * (x - 1) - 12, "≥", (5, "≥")); assert 2 * (3 + 3) == 12
S_(lambda x: x / 3 + 2 - 5, ">", (9, ">")); S_(lambda x: x / 2 - 1 - 4, "≤", (10, "≤")); assert 12 / 3 + 2 == 6
S_(lambda x: 2 * (x - 4) - 6, ">", (7, ">")); assert (6 + 4) / 2 == 5 and (6 - 4) / 2 == 1  # mcq 1
S_(lambda x: 3 * x - 5 - 10, "≥", (5, "≥"))                                          # mcq 2
S_(lambda x: 3 * (x + 2) - 18, "≤", (4, "≤"))                                        # misconception
S_(lambda x: 4 * x - 5 - 15, "≤", (5, "≤")); S_(lambda x: 2 * x + 1 - 9, ">", (4, ">")); S_(lambda x: 2 * (x + 1) - 12, "<", (5, "<")); S_(lambda x: x / 4 - 3, "≥", (12, "≥"))
assert min(x for x in range(-50, 50) if 3 * x - 2 > 10) == 5
S_(lambda x: 6 * x + 7 - 31, "≥", (4, "≥")); S_(lambda x: 3 * (x - 2) - 15, "<", (7, "<")); S_(lambda x: x / 3 + 4 - 9, "≤", (15, "≤")); assert 8 / 5 == 1.6 and 5 * 1.6 - 8 == 0; S_(lambda x: 2 * (3 * x + 1) - 26, "≥", (4, "≥"))
S_(lambda x: 4 * (2 * x - 3) - 20, "<", (4, "<")); S_(lambda x: (x + 5) / 2 - 6, "≥", (7, "≥"))
assert [x for x in range(-50, 50) if 2 * x + 1 > 3 and 3 * x - 4 <= 11] == [2, 3, 4, 5]
S_(lambda x: 7 + 3 * x - 1, ">", (-2, ">")); S_(lambda x: 4 * (x + 3) - 36, "<", (6, "<"))
assert max(s for s in range(0, 100) if 300 + 15 * s <= 900) == 40 and 300 + 15 * 41 > 900 and max(s for s in range(0, 100) if 300 + 20 * s <= 900) == 30   # problem
S_(lambda x: 2 * (x - 3) - 8, "≥", (7, "≥")); assert (8 + 3) / 2 == 5.5 and 8 / 2 - 3 == 1   # hinge 2
# practice
S_(lambda x: x + 8 - 15, "≥", (7, "≥")); S_(lambda x: x + 5 - 12, "<", (7, "<")); S_(lambda x: 4 * x - 28, "<", (7, "<")); S_(lambda x: 6 * x - 42, "≥", (7, "≥"))
S_(lambda x: 2 * x + 3 - 11, ">", (4, ">")); S_(lambda x: 3 * x + 1 - 13, ">", (4, ">")); S_(lambda x: 5 * x - 4 - 21, "≤", (5, "≤")); S_(lambda x: 3 * x - 7 - 8, "≤", (5, "≤"))
S_(lambda x: 2 * (x + 4) - 18, ">", (5, ">")); S_(lambda x: 3 * (x + 1) - 15, ">", (4, ">"))
assert [x for x in range(1, 20) if 4 * x + 3 < 20] == [1, 2, 3, 4] and [x for x in range(1, 20) if 3 * x + 5 < 18] == [1, 2, 3, 4]
S_(lambda x: x / 5 - 2 - 1, "≥", (15, "≥")); S_(lambda x: x / 2 + 3 - 8, "<", (10, "<")); S_(lambda x: 4 * (x - 3) - 10, "<", (5.5, "<")); S_(lambda x: 2 * (x - 1) - 9, "≥", (5.5, "≥"))
S_(lambda x: 3 * x + 11 - 2, ">", (-3, ">")); S_(lambda x: 4 * x + 9 - 1, "≤", (-2, "≤")); S_(lambda x: 3 * x + 4 - 19, "≥", (5, "≥")); S_(lambda x: 2 * x + 7 - 15, "≤", (4, "≤"))
S_(lambda x: 5 * (2 * x + 1) - 45, "≥", (4, "≥")); S_(lambda x: 3 * (4 * x - 2) - 30, "<", (3, "<"))
assert [x for x in range(-50, 50) if 3 * x - 1 > 5 and 2 * (x + 1) <= 14] == [3, 4, 5, 6] and [x for x in range(-50, 50) if 2 * x + 3 > 7 and 3 * (x - 1) < 12] == [3, 4]
assert not (6 - 2 * 3 > 2) and 6 - 2 * 0 > 2 and not (10 - 3 * 3 >= 4) and 10 - 3 * 2 >= 4
assert (15 - 3.5) / 2 == 5.75 and (13 - 4) / 1.5 == 6
S_(lambda x: x + (x + 2) + 2 * x - 30, "<", (7, "<")); S_(lambda x: x + 2 * x + 3 * x - 1 - 35, "≤", (6, "≤"))
# exit tickets
S_(lambda x: 2 * x + 7 - 19, ">", (6, ">")); S_(lambda x: 4 * (x - 2) - 12, "≤", (5, "≤")); S_(lambda x: 5 * x + 3 - 28, ">", (5, ">")); S_(lambda x: 3 * (x + 1) - 21, "≤", (6, "≤"))

STEPT = tbl(["step", "inequality"], [["start", "4x − 5 ≤ 15"], ["+ 5", "4x ≤ ?"], ["÷ 4", "x ≤ ?"]], widths=[4, 7])

Ld = {
 "id": "U3-L4", "unit": "Year 8 · Forming and solving inequalities", "title": "Solving inequalities",
 "objectives": [
  {"n": "1", "short": "Bar models", "head": "Solving with bar models",
   "text": "I can draw a bar model for an inequality and use it to find every value that satisfies it.",
   "pos": "Understand solving inequalities as finding the range of values that satisfy it; be able to use bar models to represent inequalities", "cycle": "Part 1"},
  {"n": "2", "short": "Written methods", "head": "Solving with written methods",
   "text": "I can solve an inequality by doing the same to both sides, including with brackets and division, and check my answer with a value.",
   "pos": "Be able to solve simple inequalities; experience manipulating inequalities pictorially and abstractly", "cycle": "Part 2"}],
 "timing": TIMING("solving with bar models", "solving with written methods"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Solving equations", "remind": "Undo each operation in reverse order, doing the same to both sides.", "eg": "3x + 2 = 17: 3x = 15, x = 5"},
  {"title": "Testing values", "remind": "Substitute a value to check whether it satisfies an inequality.", "eg": "x = 6 in 3x + 2 < 17: 20 < 17 is false"},
  {"title": "Inequalities on a number line", "remind": "< and > give an open circle; ≤ and ≥ a filled one.", "eg": "x ≥ 4: filled circle at 4, arrow right"}],
 "explore": {"title": "the bar balancer",
  "intro": "A guided investigation, then free play. The top bar is the expression and the bottom bar is the number. Make the same change to both bars and watch the inequality stay true, until x is on its own.",
  "prompts": ["Why can you take the same amount off both bars?", "What does sharing between the x bars do to the number?", "When does the symbol change?", "How is this like solving an equation? How is it different?"]},
 "keywords": [KW["solve"], KW["bar model"], KW["inverse operation"], KW["coefficient"], KW["integer solution"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L3 Further inequalities", "q": "1 < x ≤ 4. Write an inequality for 2x + 1.", "a": "3 < 2x + 1 ≤ 9"},
  {"tag": "LAST WEEK · Y8 U2 L8 Further forming and solving equations", "q": "I think of a number, multiply it by 3 and subtract 7. I get 20. Find the number.", "a": "9"},
  {"tag": "LAST MONTH · Y8 U1 L4 Position-to-term rules", "q": "Find the 25th term of 4n + 3.", "a": "4 × 25 + 3 = 103"},
  {"tag": "LAST YEAR · Y7 U3 L8 Prime patterns", "q": "Which of 51, 53 and 57 is prime?", "a": "53: 51 = 3 × 17 and 57 = 3 × 19"}],
 "cycles": [
  {"short": "Bar models", "title": "Solving with bar models", "los": "Objective 1", "sectionAnim": "bars",
   "concept": {"title": "Bars that compare",
    "points": ["To solve an inequality, find every value of x that satisfies it.",
               "3x + 2 < 17: a bar of x, x, x and 2 is shorter than a bar of 17.",
               "Take 2 off both bars: 3x < 15. Share 15 between the three x bars: x < 5."],
    "key": "Take the same off both bars, then share",
    "graph": ibar(3, 2, 17, "<"),
    "notes": "Like solving 3x + 2 = 17, but the answer is a set of values, not one value."},
   "pairs": [
    {"change": "one step.",
     "method": {"title": "Take away from both bars", "steps": [["Take the number off both bars.", "x + 6 − 6 > 10 − 6"], ["Write what's left.", "x > 4"], ["Check a value.", "x = 5: 11 > 10 ✓"]]},
     "ido": {"q": "Use a bar model to solve x + 6 > 10.", "steps": ["Take 6 off both bars", "x > 4", "Check x = 5: 11 > 10 ✓"], "graph": ibar(1, 6, 10, ">")},
     "wedo": {"q": "Solve x + 3 ≤ 8.", "steps": ["Take 3 off both bars", "x ≤ 5", "Check x = 5: 8 ≤ 8 ✓"]}},
    {"change": "several x bars.",
     "method": {"title": "Share between the x bars", "steps": [["Count the x bars.", "4 lots of x"], ["Share the number between them.", "20 ÷ 4 = 5"], ["Keep the symbol.", "x < 5"]]},
     "ido": {"q": "Use a bar model to solve 4x < 20.", "steps": ["Four x bars are shorter than 20", "20 ÷ 4 = 5", "x < 5"], "graph": ibar(4, 0, 20, "<")},
     "wedo": {"q": "Solve 3x ≥ 18.", "steps": ["Three x bars are at least as long as 18", "18 ÷ 3 = 6", "x ≥ 6"]}},
    {"change": "two steps.",
     "method": {"title": "Take away, then share", "steps": [["Take the number off both bars.", "3x < 15"], ["Share between the x bars.", "15 ÷ 3 = 5"], ["Write the solution.", "x < 5"]]},
     "ido": {"q": "Use a bar model to solve 3x + 2 < 17.", "steps": ["Take 2 off both bars: 3x < 15", "Share between 3: 15 ÷ 3 = 5", "x < 5"], "graph": ibar(3, 2, 17, "<")},
     "wedo": {"q": "Solve 2x + 5 ≥ 13.", "steps": ["Take 5 off both bars: 2x ≥ 8", "8 ÷ 2 = 4", "x ≥ 4"]}}],
   "cloze": {"text": "To {solve} an inequality, find every value that satisfies it. Taking the same amount off both bars keeps the inequality {true}. Then share what is left between the x bars: divide by the {coefficient}.",
             "extra": ["equation", "integer", "add"]},
   "mcqs": [
    {"q": "A bar of 2x + 3 is shorter than a bar of 11. Which inequality is this?", "opts": ["2x + 3 < 11", "2x + 3 > 11", "2x < 11", "2x + 3 = 11"], "ans": "A",
     "why": ["✓ shorter means less than", "That says the bar is longer", "The 3 has been left out", "An equation: the bars would be the same length"], "notes": ""},
    {"q": "Solve 5x + 1 ≤ 26.", "opts": ["x ≤ 5", "x ≥ 5", "x ≤ 5.4", "x ≤ 25"], "ans": "A",
     "why": ["✓ 5x ≤ 25, so x ≤ 5", "Dividing by a positive number doesn't turn the symbol round", "Added 1 instead of taking it off: 27 ÷ 5", "Didn't divide by 5"], "notes": ""}],
   "miscons": [
    {"who": "Raj", "task": "Solve 4x + 3 > 15.",
     "lines": ["4x > 12", "x > 12 − 4", "x > 8"], "wrong": 1,
     "why": "4x means 4 lots of x, so share 12 between the 4 x bars: divide by 4, don't subtract 4.",
     "fix": ["4x > 12", "x > 12 ÷ 4", "x > 3"], "notes": "Check: x = 4 gives 19 > 15 ✓; Raj's x = 9 works too, but so does x = 4, which isn't in his set."}],
   "activity": {"title": "Solving with bar models", "mins": 7,
    "tiers": {"green": [
       {"q": "The bar model shows 2x + 4 < 12. Take 4 off both bars: 2x is less than what?", "a": "8"},
       {"q": "Use your answer to Q1 to solve 2x + 4 < 12.", "a": "x < 4"},
       {"q": "Solve x + 7 ≥ 11.", "a": "x ≥ 4"},
       {"q": "Solve 3x < 21.", "a": "x < 7"},
       {"q": "Solve 5x ≥ 30.", "a": "x ≥ 6"}],
     "yellow": [
       {"q": "Solve 3x + 5 > 20.", "a": "x > 5"},
       {"q": "Solve 4x − 2 ≤ 18.", "a": "x ≤ 5"},
       {"q": "Solve 2x + 9 < 10.", "a": "x < 0.5"},
       {"q": "Draw a bar model for 6 + 2x ≥ 16, then solve it.", "a": "x ≥ 5"},
       {"q": "x is a positive integer and 3x + 1 < 14. How many values can x take?", "a": "4 (they are 1, 2, 3 and 4)"}],
     "red": [
       {"q": "Solve 7x + 4 > 4.", "a": "x > 0"},
       {"q": "A bar of 5x + 3 is no longer than a bar of 28. Write and solve the inequality.", "a": "5x + 3 ≤ 28, so x ≤ 5"},
       {"q": "Solve 3x + 8 ≥ 2.", "a": "x ≥ −2"},
       {"q": "x is an integer and 2x + 5 < 20. What is the largest value x can take?", "a": "7"},
       {"q": "Sam has £20. Pens cost £3 each, and he also buys a £2 notebook. Write and solve an inequality for the number of pens, p.", "a": "3p + 2 ≤ 20, so p ≤ 6"}]},
    "graph": {"tier": "green", **ibar(2, 4, 12, "<")}},
   "hinge": {"q": "Solve 3x + 4 > 19.", "opts": ["x > 5", "x < 5", "x > 15", "x > 23"], "ans": "A", "fs": "30",
    "why": ["✓ 3x > 15, so x > 5", "Dividing by a positive number keeps the symbol", "Didn't divide by 3", "Added 4 instead of taking it off, and didn't divide"], "notes": ""}},
  {"short": "Written methods", "title": "Solving with written methods", "los": "Objective 2", "sectionAnim": "solve",
   "concept": {"title": "Do the same to both sides",
    "points": ["Undo the operations in reverse order, doing the same to both sides each time.",
               "4x − 3 ≥ 13: add 3 to both sides, 4x ≥ 16; divide both sides by 4, x ≥ 4.",
               "Check with a value from the set: x = 5 gives 17 ≥ 13 ✓. Then you can show the set on a number line."],
    "key": "Inverse operations on both sides; then check a value",
    "graph": inl(0, 8, ge(4), marks=[(5, "✓")]),
    "notes": "Adding, subtracting, and multiplying or dividing by a positive number all keep the symbol the same."},
   "pairs": [
    {"change": "two steps.",
     "method": {"title": "Undo in reverse order", "steps": [["Undo the adding or subtracting.", "+ 3: 4x ≥ 16"], ["Divide by the coefficient.", "÷ 4: x ≥ 4"], ["Check a value.", "x = 5: 17 ≥ 13 ✓"]]},
     "ido": {"q": "Solve 4x − 3 ≥ 13.", "steps": ["+ 3: 4x ≥ 16", "÷ 4: x ≥ 4", "Check x = 5: 17 ≥ 13 ✓"]},
     "wedo": {"q": "Solve 5x + 2 < 27.", "steps": ["− 2: 5x < 25", "÷ 5: x < 5", "Check x = 4: 22 < 27 ✓"]}},
    {"change": "brackets.",
     "method": {"title": "Brackets", "steps": [["Divide both sides by the number outside.", "÷ 2: x + 3 < 7"], ["Undo the rest.", "− 3: x < 4"], ["Check a value.", "x = 3: 12 < 14 ✓"]]},
     "ido": {"q": "Solve 2(x + 3) < 14.", "steps": ["÷ 2: x + 3 < 7", "− 3: x < 4", "Check x = 3: 2 × 6 = 12 < 14 ✓"]},
     "wedo": {"q": "Solve 3(x − 1) ≥ 12.", "steps": ["÷ 3: x − 1 ≥ 4", "+ 1: x ≥ 5", "Check x = 5: 12 ≥ 12 ✓"]}},
    {"change": "dividing x.",
     "method": {"title": "Undo a division", "steps": [["Undo the adding or subtracting.", "− 2: x ÷ 3 > 3"], ["Multiply both sides.", "× 3: x > 9"], ["Check a value.", "x = 12: 4 + 2 = 6 > 5 ✓"]]},
     "ido": {"q": "Solve x ÷ 3 + 2 > 5.", "steps": ["− 2: x ÷ 3 > 3", "× 3: x > 9", "Check x = 12: 4 + 2 = 6 > 5 ✓"]},
     "wedo": {"q": "Solve x ÷ 2 − 1 ≤ 4.", "steps": ["+ 1: x ÷ 2 ≤ 5", "× 2: x ≤ 10", "Check x = 10: 5 − 1 = 4 ≤ 4 ✓"]}}],
   "cloze": {"text": "Solve an inequality by doing the {same} to both sides. Undo the operations in {reverse} order. {Check} the answer by substituting a value from the solution set.",
             "extra": ["square", "random", "boundary"]},
   "mcqs": [
    {"q": "Solve 2(x − 4) > 6.", "opts": ["x > 7", "x > 5", "x > 1", "x < 7"], "ans": "A",
     "why": ["✓ x − 4 > 3, so x > 7", "Multiplied only the x by 2: 2x − 4 > 6", "Took 4 off before dividing: (6 − 4) ÷ 2", "The symbol doesn't turn round"], "notes": ""},
    {"q": "Which value is in the solution set of 3x − 5 ≥ 10?", "opts": ["5", "4", "4.5", "0"], "ans": "A",
     "why": ["✓ x ≥ 5, and ≥ keeps 5 in", "3 × 4 − 5 = 7, not ≥ 10", "3 × 4.5 − 5 = 8.5", "−5 ≥ 10 is false"], "notes": ""}],
   "miscons": [
    {"who": "Ella", "task": "Solve 3(x + 2) ≤ 18.",
     "lines": ["3x + 2 ≤ 18", "3x ≤ 16", "x ≤ 5.33…"], "wrong": 0,
     "why": "The 3 multiplies everything in the bracket: 3x + 6. Or divide both sides by 3 first: x + 2 ≤ 6.",
     "fix": ["x + 2 ≤ 6", "x ≤ 4", "Check x = 4: 3 × 6 = 18 ≤ 18 ✓"], "notes": "Checking a value catches this: x = 5 gives 21 ≤ 18, false, but 5 is in Ella's set."}],
   "activity": {"title": "Solving with written methods", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table to solve 4x − 5 ≤ 15.", "a": "x ≤ 5"},
       {"q": "Solve 2x + 1 > 9.", "a": "x > 4"},
       {"q": "Solve 2(x + 1) < 12.", "a": "x < 5"},
       {"q": "Solve x ÷ 4 ≥ 3.", "a": "x ≥ 12"},
       {"q": "Solve 3x − 2 > 10. What is the smallest integer that satisfies it?", "a": "5, since x > 4"}],
     "yellow": [
       {"q": "Solve 6x + 7 ≥ 31.", "a": "x ≥ 4"},
       {"q": "Solve 3(x − 2) < 15.", "a": "x < 7"},
       {"q": "Solve x ÷ 3 + 4 ≤ 9.", "a": "x ≤ 15"},
       {"q": "Solve 5x − 8 > 0.", "a": "x > 1.6"},
       {"q": "Solve 2(3x + 1) ≥ 26.", "a": "x ≥ 4"}],
     "red": [
       {"q": "Solve 4(2x − 3) < 20.", "a": "x < 4"},
       {"q": "Solve (x + 5) ÷ 2 ≥ 6.", "a": "x ≥ 7"},
       {"q": "x is an integer. How many values of x satisfy both 2x + 1 > 3 and 3x − 4 ≤ 11?", "a": "4 (they are 2, 3, 4 and 5)"},
       {"q": "Solve 7 + 3x > 1.", "a": "x > −2"},
       {"q": "A rectangle is (x + 3) cm by 4 cm. Its area is less than 36 cm². Write and solve an inequality for x.", "a": "4(x + 3) < 36, so x < 6"}]},
    "graph": {"tier": "green", **STEPT}},
   "problem": {"title": "The coach trip",
    "context": "A school hires a coach for a trip. It costs £300 plus £15 for each student. The school can spend at most £900.",
    "question": "(a) Which inequality shows the cost for s students? (b) What is the greatest number of students who can go? (c) The price rises to £20 a student. What is the greatest number now?",
    "think": ["‘At most £900’ means the cost is ≤ 900.", "Take 300 off both sides, then divide by 15.", "Solve again with 20 instead of 15."],
    "graph": bmod([("cost", [(300, "300", A4), (600, "15s", A1)]), ("budget", [(900, "900", A3)])], top="300 + 15s ≤ 900"),
    "answer": ["(a) The cost is at most 900: 300 + 15s ≤ 900.", "(b) Take 300 off both sides: 15s ≤ 600, so s ≤ 40. At most 40 students.", "(c) Now 300 + 20s ≤ 900, so 20s ≤ 600 and s ≤ 30. At most 30 students."],
    "notes": "Check (b): 40 students cost £900, which is allowed; 41 cost £915."},
   "hinge": {"q": "Solve 2(x − 3) ≥ 8.", "opts": ["x ≥ 7", "x ≥ 1", "x ≥ 5.5", "x ≤ 7"], "ans": "A", "fs": "30",
    "why": ["✓ x − 3 ≥ 4, so x ≥ 7", "Subtracted 3 instead of adding it", "Multiplied only the x by 2", "The symbol doesn't turn round"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Solve x + 8 ≥ 15.", "x ≥ 7", ["Take 8 off both sides", "x ≥ 7", "Check x = 7: 15 ≥ 15 ✓"],
        tw("Solve x + 5 < 12.", "x < 7", ["Take 5 off both sides", "x < 7", "Check x = 6: 11 < 12 ✓"])),
   item("LO1", "Solve 4x < 28.", "x < 7", ["Four x bars are shorter than 28", "28 ÷ 4 = 7", "x < 7"],
        tw("Solve 6x ≥ 42.", "x ≥ 7", ["42 ÷ 6 = 7", "The symbol stays ≥", "x ≥ 7"])),
   item("LO1", "Use the bar model to solve 2x + 3 > 11.", "x > 4", ["Take 3 off both bars: 2x > 8", "Share between 2: 8 ÷ 2 = 4", "x > 4"],
        tw("Use the bar model to solve 3x + 1 > 13.", "x > 4", ["Take 1 off: 3x > 12", "12 ÷ 3 = 4", "x > 4"], graph=ibar(3, 1, 13, ">")),
        graph=ibar(2, 3, 11, ">")),
   item("LO2", "Solve 5x − 4 ≤ 21.", "x ≤ 5", ["+ 4: 5x ≤ 25", "÷ 5: x ≤ 5", "Check x = 5: 21 ≤ 21 ✓"],
        tw("Solve 3x − 7 ≤ 8.", "x ≤ 5", ["+ 7: 3x ≤ 15", "÷ 3: x ≤ 5", "Check x = 5: 8 ≤ 8 ✓"])),
   item("LO2", "Solve 2(x + 4) > 18.", "x > 5", ["÷ 2: x + 4 > 9", "− 4: x > 5", "Check x = 6: 20 > 18 ✓"],
        tw("Solve 3(x + 1) > 15.", "x > 4", ["÷ 3: x + 1 > 5", "− 1: x > 4", "Check x = 5: 18 > 15 ✓"]))],
  "silver": [
   item("LO1", "x is a positive integer and 4x + 3 < 20. List the values x can take.", "1, 2, 3, 4", ["4x < 17", "x < 4.25", "1, 2, 3, 4"],
        tw("x is a positive integer and 3x + 5 < 18. List the values x can take.", "1, 2, 3, 4", ["3x < 13", "x < 4.33…", "1, 2, 3, 4"])),
   item("LO2", "Solve x ÷ 5 − 2 ≥ 1.", "x ≥ 15", ["+ 2: x ÷ 5 ≥ 3", "× 5: x ≥ 15", "Check x = 15: 3 − 2 = 1 ≥ 1 ✓"],
        tw("Solve x ÷ 2 + 3 < 8.", "x < 10", ["− 3: x ÷ 2 < 5", "× 2: x < 10", "Check x = 8: 4 + 3 = 7 < 8 ✓"])),
   item("LO2", "Solve 4(x − 3) < 10.", "x < 5.5", ["÷ 4: x − 3 < 2.5", "+ 3: x < 5.5", "Check x = 5: 8 < 10 ✓"],
        tw("Solve 2(x − 1) ≥ 9.", "x ≥ 5.5", ["÷ 2: x − 1 ≥ 4.5", "+ 1: x ≥ 5.5", "Check x = 6: 10 ≥ 9 ✓"])),
   item("LO2", "Solve 3x + 11 > 2.", "x > −3", ["− 11: 3x > −9", "÷ 3: x > −3", "Check x = 0: 11 > 2 ✓"],
        tw("Solve 4x + 9 ≤ 1.", "x ≤ −2", ["− 9: 4x ≤ −8", "÷ 4: x ≤ −2", "Check x = −2: 1 ≤ 1 ✓"])),
   item("LO1", "A bar of 3x + 4 is at least as long as a bar of 19. Write and solve the inequality.", "3x + 4 ≥ 19, so x ≥ 5", ["At least as long: ≥", "3x + 4 ≥ 19", "3x ≥ 15, x ≥ 5"],
        tw("A bar of 2x + 7 is at most as long as a bar of 15. Write and solve the inequality.", "2x + 7 ≤ 15, so x ≤ 4", ["2x + 7 ≤ 15", "2x ≤ 8", "x ≤ 4"]))],
  "gold": [
   item("LO2", "Solve 5(2x + 1) ≥ 45.", "x ≥ 4", ["÷ 5: 2x + 1 ≥ 9", "− 1: 2x ≥ 8", "÷ 2: x ≥ 4"],
        tw("Solve 3(4x − 2) < 30.", "x < 3", ["÷ 3: 4x − 2 < 10", "+ 2: 4x < 12", "÷ 4: x < 3"])),
   item("LO2", "x is an integer. Find all the values that satisfy both 3x − 1 > 5 and 2(x + 1) ≤ 14.", "3, 4, 5, 6", ["3x − 1 > 5: x > 2", "2(x + 1) ≤ 14: x ≤ 6", "3, 4, 5, 6"],
        tw("x is an integer. Find all the values that satisfy both 2x + 3 > 7 and 3(x − 1) < 12.", "3, 4", ["x > 2", "x < 5", "3, 4"])),
   item("LO2", "Ana solves 6 − 2x > 2 and gets x > 2. Test a value to show she is wrong, then find the correct solution.", "x = 3 gives 6 − 6 = 0, and 0 > 2 is false. The boundary is x = 2 and x = 0 works, so x < 2",
        ["Test x = 3: 6 − 6 = 0 > 2 is false", "Boundary: 6 − 2x = 2 when x = 2", "Test x = 0: 6 > 2 ✓, so x < 2"],
        tw("Ben solves 10 − 3x ≥ 4 and gets x ≥ 2. Show he is wrong and find the correct solution.", "x = 3 gives 1 ≥ 4, false. Correct: x ≤ 2", ["Test x = 3: 10 − 9 = 1 ≥ 4 is false", "Boundary x = 2", "x = 0 works: x ≤ 2"])),
   item("LO2", "A taxi costs £3.50 plus £2 a mile. Tom has £15. Write and solve an inequality for the number of miles, m. What is the greatest whole number of miles?", "3.5 + 2m ≤ 15, so m ≤ 5.75: 5 miles",
        ["3.5 + 2m ≤ 15", "2m ≤ 11.5, m ≤ 5.75", "5 whole miles"],
        tw("A taxi costs £4 plus £1.50 a mile. Mo has £13. Find the greatest whole number of miles.", "4 + 1.5m ≤ 13, so m ≤ 6: 6 miles", ["4 + 1.5m ≤ 13", "1.5m ≤ 9", "m ≤ 6"])),
   item("LO1", "A triangle has sides x, x + 2 and 2x. Its perimeter is less than 30. Write and solve an inequality for x.", "4x + 2 < 30, so x < 7",
        ["x + x + 2 + 2x = 4x + 2", "4x + 2 < 30", "4x < 28, x < 7"],
        tw("A triangle has sides x, 2x and 3x − 1. Its perimeter is at most 35. Write and solve an inequality.", "6x − 1 ≤ 35, so x ≤ 6", ["6x − 1 ≤ 35", "6x ≤ 36", "x ≤ 6"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 2x + 7 > 19.", "a": "x > 6"},
           {"q": "Solve 4(x − 2) ≤ 12.", "a": "x ≤ 5"}],
 "exitB": [{"q": "Solve 5x + 3 > 28.", "a": "x > 5"},
           {"q": "Solve 3(x + 1) ≤ 21.", "a": "x ≤ 6"}],
 "plenary": {"q": "How is solving an inequality like solving an equation, and how is it different?",
   "follow": "Next lesson: forming inequalities from perimeters, angles and lengths.",
   "graph": tbl(["", "equation", "inequality"], [["question", "3x + 2 = 17", "3x + 2 < 17"], ["answer", "x = 5", "x < 5"], ["how many", "one value", "a set of values"]], widths=[5, 6, 6]),
   "notes": "The same steps; the answer is a set. For now every step keeps the symbol: next we'll see when it doesn't."},
}
save(Ld, "u3-l4")
