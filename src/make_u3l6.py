# Builds u3-l6.json: Year 8 Unit 3 Lesson 6, Forming and solving inequalities (bar models with x on both sides, and contexts)
import sys; sys.path.insert(0, "/home/claude/web/u3lib")
from common import *
from kw import KW
A1, A3, A4 = "accent1", "accent3", "accent4"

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
def S2(a, c, b, d, sym, want):
    """a·x + c sym b·x + d has the solution want = (boundary, symbol for x)"""
    S_(lambda x: a * x + c - (b * x + d), sym, want)

# ---------- diagrams ----------
def ex(k, c, v="x"):
    t = "" if k == 0 else (v if k == 1 else f"{k}{v}")
    if c == 0: return t or "0"
    return f"{t} + {c}" if t else str(c)
def ibar2(a, c, b, d, sym, labels=None, top=True, xv=None, v="x"):
    """a bar model of a·v + c (top) against b·v + d (bottom), with v drawn at a value that makes the picture agree with the symbol"""
    B = (d - c) / (a - b)
    if xv is None:
        xv = next(t for t in (B * 1.3, B * 0.75, B + 2, B * 0.5, B + 4) if t > 0.4 and OPS[sym](a * t + c, b * t + d) and abs(a * t + c - b * t - d) > 0.3)
    assert OPS[sym](a * xv + c, b * xv + d)
    row = lambda k, n: [(xv, v, A1)] * k + ([(n, str(n), A4)] if n else [])
    la, lb = (labels or (ex(a, c, v), ex(b, d, v)))
    return bmod([(la, row(a, c)), (lb, row(b, d))], top=f"{ex(a, c, v)} {sym} {ex(b, d, v)}" if top else None)

# ---------- checks ----------
# Do Now
S_(lambda x: 2 * x + 8 - 20, ">", (6, ">")); assert 3 * 4 - 2 > 2 * 4 + 1 and 5 * 5 + 3 == 2 * 5 + 18 and 4 + 11 * 3 == 37 and 3 * (4 + 6) - 8 / 2 == 26
# cycle 1: bar models with x on both sides
S2(3, 1, 1, 9, "<", (4, "<"))                                                              # concept, I do 2
S2(2, 3, 1, 7, ">", (4, ">")); S2(3, 2, 2, 6, "≤", (4, "≤"))                                # pair 1
S2(5, 4, 2, 19, "≥", (5, "≥"))                                                             # pair 2 we do
S2(1, 12, 3, 2, ">", (5, "<")); S2(2, 15, 5, 3, "≤", (4, "≥"))                             # pair 3
S2(4, 3, 2, 11, ">", (4, ">")); assert (11 + 3) / 2 == 7                                    # mcq 1
S2(3, 8, 5, 2, "≥", (3, "≤")); assert (8 + 2) / 2 == 5                                      # mcq 2
S2(5, 2, 2, 14, ">", (4, ">")); assert 5 * 5 + 2 > 2 * 5 + 14                               # misconception
S2(2, 5, 1, 9, ">", (4, ">")); S2(3, 1, 2, 6, "≤", (5, "≤")); S2(2, 7, 1, 10, "<", (3, "<")); S2(4, 0, 3, 8, "≥", (8, "≥"))   # activity green
S2(3, 2, 1, 12, ">", (5, ">")); S2(5, 1, 2, 16, "≤", (5, "≤")); S2(4, -3, 2, 7, "<", (5, "<")); S2(1, 15, 4, 3, "≥", (4, "≤")); S2(6, 5, 2, 7, ">", (0.5, ">"))   # yellow
S2(7, -4, 3, 10, "≥", (3.5, "≥")); S2(2, 8, 1, 13, "<", (5, "<")); S2(3, 3, 5, -7, ">", (5, "<")); assert max(x for x in range(-50, 50) if 4 * x + 1 < 2 * x + 10) == 4; S2(5, 2, 2, 14, "≤", (4, "≤"))   # red
S2(3, 4, 1, 10, "<", (3, "<")); assert (10 + 4) / 2 == 7                                    # hinge 1
# cycle 2: contexts
S_(lambda v: 20 + 5 * v - 60, "≤", (8, "≤")); S_(lambda h: 30 + 20 * h - 110, ">", (4, ">"))   # pair 1
S2(3, 5, 1, 17, ">", (6, ">")); assert 3 * 7 + 5 == 26 and 7 + 17 == 24; S2(4, 2, 2, 12, "≤", (5, "≤"))   # concept, pair 2
S2(2, 10, 4, 0, "<", (5, ">")); S2(3, 30, 5, 0, "<", (15, ">"))                             # pair 3
S2(2, 5, 3, 0, "<", (5, ">"))                                                              # mcq 2
S2(1, 12, 4, 0, "<", (4, ">")); assert 12 + 5 < 4 * 5                                       # misconception
S_(lambda t: 6 * t - 30, "≤", (5, "≤")); S_(lambda m: 4 + 2 * m - 16, "<", (6, "<")); S2(2, 3, 1, 8, ">", (5, ">")); S2(3, 0, 1, 10, "<", (5, "<")); S2(1, 20, 3, 0, "<", (10, ">"))   # green
assert max(v for v in range(0, 100) if 15 + 4 * v <= 55) == 10; S2(4, 1, 2, 9, ">", (4, ">")); S2(2, 6, 3, 0, "<", (6, ">")); S2(2, 3, 1, 8, ">", (5, ">")); S2(3, 0, 2, 5, "<", (5, "<"))   # yellow
assert max(g for g in range(0, 100) if 5 * g < 12 + 3 * g) == 5; S2(4, 10, 2, 50, ">", (20, ">")); assert min(w for w in range(0, 100) if 9 * w > 40 + 5 * w) == 11
S2(4, 12, 2, 16, ">", (2, ">")); assert 4 * (3 + 3) > 2 * (3 + 6) + 4; S2(10, 40, 15, 25, "<", (3, ">"))   # red
S2(3, 5, 2, 11, "<", (6, "<")); assert 5 + 30 == 35 and 11 + 20 == 31 and 5 + 18 == 11 + 12 == 23   # problem
S2(4, 0, 2, 8, "<", (4, "<"))                                                              # hinge 2
# practice
S2(2, 1, 1, 6, ">", (5, ">")); S2(3, 2, 2, 7, ">", (5, ">")); S2(4, 3, 3, 8, "≤", (5, "≤")); S2(5, 2, 4, 9, "≤", (7, "≤")); S2(3, 2, 1, 12, "<", (5, "<")); S2(4, 1, 2, 9, "<", (4, "<"))
S_(lambda t: 7 * t - 42, "≤", (6, "≤")); S_(lambda c: 3 * c - 24, "<", (8, "<")); S2(3, 2, 1, 12, ">", (5, ">")); S2(4, 1, 2, 11, ">", (5, ">"))
S2(1, 20, 5, 4, "≥", (4, "≤")); S2(2, 18, 5, 6, "≥", (4, "≤")); S2(6, -5, 2, 9, ">", (3.5, ">")); S2(5, -2, 1, 8, ">", (2.5, ">"))
S2(2, 8, 4, 0, "<", (4, ">")); S2(2, 24, 5, 0, "<", (8, ">")); S2(3, 1, 1, 9, ">", (4, ">")); S2(4, -2, 2, 6, ">", (4, ">"))
assert max(x for x in range(-50, 50) if 5 * x + 2 < 3 * x + 11) == 4 and max(x for x in range(-50, 50) if 4 * x - 1 < x + 12) == 4
S2(3, 6, 1, 14, ">", (4, ">")); S2(4, -4, 2, 6, "≤", (5, "≤"))
assert min(w for w in range(0, 100) if 10 * w > 30 + 6 * w) == 8 and min(w for w in range(0, 100) if 7 * w > 27 + 4 * w) == 10
S2(20, 50, 25, 30, "<", (4, ">")); assert 50 + 80 == 30 + 100 == 130; S2(15, 40, 20, 10, "<", (6, ">")); assert 40 + 90 == 10 + 120 == 130
S2(2, 9, 5, 3, ">", (2, "<")); assert not (2 * 3 + 9 > 5 * 3 + 3); S2(3, 10, 5, 4, "≥", (3, "≤")); assert not (3 * 4 + 10 >= 5 * 4 + 4)
S2(4, 8, 3, 15, ">", (7, ">")); S2(4, 4, 5, 0, ">", (4, "<"))
# exit tickets
S2(4, 3, 2, 13, ">", (5, ">")); S2(2, 6, 5, 0, "<", (2, ">")); S2(5, 1, 3, 9, "≤", (4, "≤")); S2(3, 20, 5, 0, "<", (10, ">"))

Ld = {
 "id": "U3-L6", "unit": "Year 8 · Forming and solving inequalities", "title": "Forming and solving inequalities",
 "objectives": [
  {"n": "1", "short": "x on both sides", "head": "Bar models with x on both sides",
   "text": "I can use a bar model to solve an inequality with x on both sides, by taking the same off both bars.",
   "pos": "Be able to represent and solve inequalities pictorially; understand bar modelling as a representation of solving inequalities", "cycle": "Part 1"},
  {"n": "2", "short": "From a context", "head": "Forming and solving from a context",
   "text": "I can form an inequality from a context, including two amounts to compare, and solve it.",
   "pos": "Be able to form and solve inequalities from a context; experience identifying and representing inequalities from a context", "cycle": "Part 2"}],
 "timing": TIMING("bar models with x on both sides", "forming and solving from a context"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Solving inequalities", "remind": "Do the same to both sides. Adding, subtracting and dividing by a positive number keep the symbol.", "eg": "3x + 2 < 17: 3x < 15, so x < 5"},
  {"title": "Equations with x on both sides", "remind": "Take the smaller x term off both sides first.", "eg": "5x + 3 = 2x + 18: 3x + 3 = 18, so x = 5"},
  {"title": "Words into symbols", "remind": "More than >, at least ≥, less than <, at most ≤.", "eg": "at most £20: ≤ 20"}],
 "explore": {"title": "the bar leveller",
  "intro": "A guided investigation, then free play. Both bars have x bars in them. Take the same off both bars and watch which bar is longer, until x is on its own.",
  "prompts": ["Why can you take an x off both bars?", "Which bar should you take the x's off first?", "What does 5 > x tell you about x?", "How is this like solving an equation with x on both sides?"]},
 "keywords": [KW["unknown"], KW["expression"], KW["form"], KW["context"], KW["cheaper"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L5 Forming inequalities", "q": "A rectangle is x cm by 4 cm. Its perimeter is more than 20 cm. Solve for x.", "a": "2x + 8 > 20, so x > 6"},
  {"tag": "LAST WEEK · Y8 U3 L2 Inequalities and substitution", "q": "Does x = 4 satisfy 3x − 2 > 2x + 1?", "a": "Yes: 10 > 9"},
  {"tag": "LAST MONTH · Y8 U1 L6 Tracking calculations", "q": "A dot chain starts with 4 dots and adds 3 each time. Work out term 12.", "a": "4 + 11 × 3 = 37"},
  {"tag": "LAST YEAR · Y7 U4 L2 Combined operations", "q": "Work out 3 × (4 + 6) − 8 ÷ 2.", "a": "30 − 4 = 26"}],
 "cycles": [
  {"short": "x on both sides", "title": "Bar models with x on both sides", "los": "Objective 1", "sectionAnim": "both",
   "concept": {"title": "x in both bars",
    "points": ["3x + 1 < x + 9: both bars have x bars in them.",
               "Take one x off both bars: 2x + 1 < 9. The top bar is still the shorter one.",
               "Then take 1 off both and share between the x bars: 2x < 8, so x < 4."],
    "key": "Take the same x off both bars, then the number, then share",
    "graph": ibar2(3, 1, 1, 9, "<"),
    "notes": "Take off the smaller number of x's, so every x term stays positive: the same as with equations."},
   "pairs": [
    {"change": "x on both sides.",
     "method": {"title": "Take x off both bars", "steps": [["Take the smaller number of x's off both bars.", "x + 3 > 7"], ["Take the number off both bars.", "x > 4"], ["Check a value.", "x = 5: 13 > 12 ✓"]]},
     "ido": {"q": "Use a bar model to solve 2x + 3 > x + 7.", "steps": ["Take x off both bars: x + 3 > 7", "Take 3 off both bars", "x > 4"], "graph": ibar2(2, 3, 1, 7, ">")},
     "wedo": {"q": "Solve 3x + 2 ≤ 2x + 6.", "steps": ["Take 2x off both bars: x + 2 ≤ 6", "Take 2 off both bars", "x ≤ 4"]}},
    {"change": "x bars left to share.",
     "method": {"title": "Take off, take off, share", "steps": [["Take the x's off.", "2x + 1 < 9"], ["Take the number off.", "2x < 8"], ["Share between the x bars.", "x < 4"]]},
     "ido": {"q": "Solve 3x + 1 < x + 9.", "steps": ["Take x off both: 2x + 1 < 9", "Take 1 off both: 2x < 8", "Share: x < 4"], "graph": ibar2(3, 1, 1, 9, "<")},
     "wedo": {"q": "Solve 5x + 4 ≥ 2x + 19.", "steps": ["Take 2x off both: 3x + 4 ≥ 19", "Take 4 off both: 3x ≥ 15", "x ≥ 5"]}},
    {"change": "more x's on the right.",
     "method": {"title": "x's on the right", "steps": [["Take the smaller x term off both sides.", "12 > 2x + 2"], ["Take the number off, then share.", "10 > 2x, so 5 > x"], ["Read it from the x side.", "5 > x means x < 5"]]},
     "ido": {"q": "Solve x + 12 > 3x + 2.", "steps": ["Take x off both: 12 > 2x + 2", "Take 2 off and share: 5 > x", "5 > x means x < 5"], "graph": ibar2(1, 12, 3, 2, ">")},
     "wedo": {"q": "Solve 2x + 15 ≤ 5x + 3.", "steps": ["Take 2x off both: 15 ≤ 3x + 3", "12 ≤ 3x, so 4 ≤ x", "x ≥ 4"]}}],
   "cloze": {"text": "With x on both sides, take the {same} number of x's off both bars. Take off the {smaller} number of x's so every x term stays positive. 5 > x says the same as x {<} 5.",
             "extra": ["larger", "different", ">"]},
   "mcqs": [
    {"q": "Solve 4x + 3 > 2x + 11.", "opts": ["x > 4", "x > 8", "x > 7", "x < 4"], "ans": "A",
     "why": ["✓ 2x + 3 > 11, so 2x > 8 and x > 4", "4x − 2x is 2x, not x", "Added 3 instead of taking it off: 2x > 14", "Taking the same off both sides keeps the symbol"], "notes": ""},
    {"q": "Solve 3x + 8 ≥ 5x + 2.", "opts": ["x ≤ 3", "x ≥ 3", "x ≤ 6", "x ≤ 5"], "ans": "A",
     "why": ["✓ 8 ≥ 2x + 2, so 6 ≥ 2x and 3 ≥ x", "3 ≥ x means x is at most 3", "Share the 6 between the two x's", "Added 2 instead of taking it off: 10 ≥ 2x"], "notes": ""}],
   "miscons": [
    {"who": "Kim", "task": "Solve 5x + 2 > 2x + 14.",
     "lines": ["7x + 2 > 14", "7x > 12", "x > 12 ÷ 7"], "wrong": 0,
     "why": "To take 2x off both bars, subtract it: 5x − 2x = 3x, not 7x.",
     "fix": ["3x + 2 > 14", "3x > 12", "x > 4"], "notes": "Check x = 5: 27 > 24 ✓."}],
   "activity": {"title": "x on both sides", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the bar model. Take x off both bars: x + 5 is more than what?", "a": "9"},
       {"q": "Now solve 2x + 5 > x + 9.", "a": "x > 4"},
       {"q": "Solve 3x + 1 ≤ 2x + 6.", "a": "x ≤ 5"},
       {"q": "Solve 2x + 7 < x + 10.", "a": "x < 3"},
       {"q": "Solve 4x ≥ 3x + 8.", "a": "x ≥ 8"}],
     "yellow": [
       {"q": "Solve 3x + 2 > x + 12.", "a": "x > 5"},
       {"q": "Solve 5x + 1 ≤ 2x + 16.", "a": "x ≤ 5"},
       {"q": "Solve 4x − 3 < 2x + 7.", "a": "x < 5"},
       {"q": "Solve x + 15 ≥ 4x + 3.", "a": "x ≤ 4"},
       {"q": "Solve 6x + 5 > 2x + 7.", "a": "x > 0.5"}],
     "red": [
       {"q": "Solve 7x − 4 ≥ 3x + 10.", "a": "x ≥ 3.5"},
       {"q": "Solve 2(x + 4) < x + 13.", "a": "x < 5"},
       {"q": "Solve 3(x + 1) > 5x − 7.", "a": "x < 5"},
       {"q": "x is an integer and 4x + 1 < 2x + 10. What is the largest value x can take?", "a": "4"},
       {"q": "Solve 5x + 2 ≤ 2(x + 7).", "a": "x ≤ 4"}]},
    "graph": {"tier": "green", **ibar2(2, 5, 1, 9, ">")}},
   "hinge": {"q": "Solve 3x + 4 < x + 10.", "opts": ["x < 3", "x < 6", "x < 7", "x > 3"], "ans": "A", "fs": "30",
    "why": ["✓ 2x + 4 < 10, so 2x < 6 and x < 3", "Didn't share: 2x < 6", "Added 4 instead of taking it off: 2x < 14", "Taking the same off both bars keeps the symbol"], "notes": ""}},
  {"short": "From a context", "title": "Forming and solving from a context", "los": "Objective 2", "sectionAnim": "context",
   "concept": {"title": "From words to bars",
    "points": ["Ali has 3 bags of x sweets and 5 loose ones. Bea has 1 bag and 17 loose ones. Ali has more.",
               "Write each amount with x: 3x + 5 and x + 17. ‘More’ gives >: 3x + 5 > x + 17.",
               "Solve: 2x + 5 > 17, 2x > 12, so x > 6. Each bag has more than 6 sweets."],
    "key": "Write each amount with x, choose the symbol, then solve",
    "graph": ibar2(3, 5, 1, 17, ">", labels=("Ali", "Bea")),
    "notes": "Check: with 7 sweets in a bag, Ali has 26 and Bea has 24."},
   "pairs": [
    {"change": "one amount with a letter.",
     "method": {"title": "Words into an inequality", "steps": [["Write the amount with a letter.", "20 + 5v"], ["Choose the symbol from the words.", "at most £60: ≤"], ["Solve.", "5v ≤ 40, so v ≤ 8"]]},
     "ido": {"q": "A gym charges £20 to join and £5 a visit. Sam can spend at most £60. Write and solve an inequality for the number of visits, v.", "steps": ["20 + 5v ≤ 60", "5v ≤ 40", "v ≤ 8: at most 8 visits"]},
     "wedo": {"q": "A plumber charges £30 plus £20 an hour. The bill is more than £110. Write and solve an inequality for the hours, h.", "steps": ["30 + 20h > 110", "20h > 80", "h > 4"]}},
    {"change": "two amounts to compare.",
     "method": {"title": "Two amounts", "steps": [["Write both amounts with x.", "3x + 5 and x + 17"], ["Choose the symbol from the words.", "more: >"], ["Solve.", "2x + 5 > 17, so x > 6"]]},
     "ido": {"q": "Ali has 3 bags of x sweets and 5 loose ones. Bea has 1 bag of x sweets and 17 loose ones. Ali has more sweets than Bea. Write and solve an inequality.", "steps": ["3x + 5 > x + 17", "2x + 5 > 17", "2x > 12, so x > 6"], "graph": ibar2(3, 5, 1, 17, ">", labels=("Ali", "Bea"))},
     "wedo": {"q": "Cal has 4 boxes of x pens and 2 loose pens. Dee has 2 boxes and 12 loose pens. Cal has at most as many pens as Dee. Write and solve an inequality.", "steps": ["4x + 2 ≤ 2x + 12", "2x + 2 ≤ 12", "2x ≤ 10, so x ≤ 5"]}},
    {"change": "comparing costs.",
     "method": {"title": "Which is cheaper?", "steps": [["Write each cost with the same letter.", "A: 10 + 2n, B: 4n"], ["Cheaper means less than.", "10 + 2n < 4n"], ["Take the smaller n term off, then solve.", "10 < 2n, so n > 5"]]},
     "ido": {"q": "Phone plan A costs £10 plus £2 a gigabyte. Plan B costs £4 a gigabyte. For how many gigabytes, n, is plan A cheaper?", "steps": ["10 + 2n < 4n", "Take 2n off: 10 < 2n", "5 < n, so n > 5"]},
     "wedo": {"q": "Gym A costs £30 plus £3 a visit. Gym B costs £5 a visit. For how many visits, v, is gym A cheaper?", "steps": ["30 + 3v < 5v", "Take 3v off: 30 < 2v", "v > 15"]}}],
   "cloze": {"text": "To form an inequality from a context, write each amount with the same {letter}. ‘Cheaper’ means {less} than, and ‘at most’ means {≤}.",
             "extra": ["more", "≥", "number"]},
   "mcqs": [
    {"q": "Tia has 2 bags of x marbles and 9 loose ones. Raj has 5 bags and 3 loose ones. Raj has more. Which inequality is right?", "opts": ["5x + 3 > 2x + 9", "2x + 9 > 5x + 3", "5x + 3 ≥ 2x + 9", "7x + 12 > 0"], "ans": "A",
     "why": ["✓ Raj's amount is more than Tia's", "That says Tia has more", "‘More’ is >, not ≥", "Added the amounts instead of comparing them"], "notes": ""},
    {"q": "Taxi A costs £5 plus £2 a mile. Taxi B costs £3 a mile. For how many miles, m, is taxi A cheaper?", "opts": ["m > 5", "m < 5", "m > 2.5", "m ≥ 5"], "ans": "A",
     "why": ["✓ 5 + 2m < 3m, so 5 < m", "That's when taxi B is cheaper", "Take 2m off both sides: 5 < m, not 5 < 2m", "At 5 miles they cost the same, so 5 isn't included"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Hire A costs £12 plus £1 a day. Hire B costs £4 a day. When is hire A cheaper?",
     "lines": ["12 + d < 4d", "12 < 3d", "4 < d, so d < 4"], "wrong": 2,
     "why": "4 < d says d is more than 4. Read it from the d side: d > 4.",
     "fix": ["12 + d < 4d", "12 < 3d", "4 < d, so d > 4"], "notes": "Check d = 5: hire A costs £17 and hire B costs £20, so A is cheaper ✓."}],
   "activity": {"title": "From a context", "mins": 7,
    "tiers": {"green": [
       {"q": "Tickets cost £6 each. Max has at most £30. Solve for the number of tickets, t.", "a": "6t ≤ 30, so t ≤ 5"},
       {"q": "A taxi costs £4 plus £2 a mile. The fare is less than £16. Solve for the miles, m.", "a": "4 + 2m < 16, so m < 6"},
       {"q": "Amy has 2 bags of x sweets and 3 more. Ben has 1 bag and 8 more. Amy has more. Solve 2x + 3 > x + 8.", "a": "x > 5"},
       {"q": "Kit has 3 bags of x marbles. Lou has 1 bag and 10 more. Kit has fewer. Solve 3x < x + 10.", "a": "x < 5"},
       {"q": "Plan A: £20 plus £1 a day. Plan B: £3 a day. Solve 20 + d < 3d to find when A is cheaper.", "a": "d > 10"}],
     "yellow": [
       {"q": "A gym costs £15 to join plus £4 a visit. Jo has £55. Find the greatest number of visits.", "a": "10"},
       {"q": "Sam has 4 boxes of x pens and 1 more. Tom has 2 boxes and 9 more. Sam has more. Solve for x.", "a": "4x + 1 > 2x + 9, so x > 4"},
       {"q": "Taxi A: £6 plus £2 a mile. Taxi B: £3 a mile. For how many miles, m, is taxi A cheaper?", "a": "6 + 2m < 3m, so m > 6"},
       {"q": "A rectangle's length, (2x + 3) cm, is more than its width, (x + 8) cm. Solve for x.", "a": "2x + 3 > x + 8, so x > 5"},
       {"q": "Shop A: pens £2 each plus £5 delivery. Shop B: pens £3 each. For how many pens, n, is shop B cheaper?", "a": "3n < 2n + 5, so n < 5"}],
     "red": [
       {"q": "Plan A: £12 plus £3 per GB. Plan B: £5 per GB. B is cheaper for up to how many whole GB?", "a": "5"},
       {"q": "Two angles are 4x + 10 and 2x + 50. The first is bigger. Solve for x.", "a": "4x + 10 > 2x + 50, so x > 20"},
       {"q": "Mo has £40 and saves £5 a week. Nia saves £9 a week from £0. After how many whole weeks does Nia have more?", "a": "11"},
       {"q": "A square has side (x + 3) cm. A rectangle is (x + 6) cm by 2 cm. The square's perimeter is longer. Solve for x.", "a": "4x + 12 > 2x + 16, so x > 2"},
       {"q": "Hire A: £40 plus £10 a day. B: £25 plus £15 a day. For how many days, d, is A cheaper?", "a": "40 + 10d < 25 + 15d, so d > 3"}]}},
   "problem": {"title": "The two taxis",
    "context": "Taxi A charges £5 plus £3 a mile. Taxi B charges £11 plus £2 a mile.",
    "question": "(a) Which inequality shows when taxi A is cheaper for m miles? (b) For which distances is taxi A cheaper? (c) Kai travels 10 miles. Which taxi is cheaper, and by how much?",
    "think": ["Write each fare with m.", "Cheaper means less than. Take 2m off both sides.", "Work out both fares for m = 10."],
    "graph": bmod([("Taxi A", [(5, "5", A4)] + [(4, "m", A1)] * 3), ("Taxi B", [(11, "11", A4)] + [(4, "m", A1)] * 2)], top="5 + 3m < 11 + 2m"),
    "answer": ["(a) 5 + 3m < 11 + 2m.", "(b) Take 2m off: 5 + m < 11, so m < 6. Taxi A is cheaper for less than 6 miles.", "(c) Taxi A: 5 + 30 = £35. Taxi B: 11 + 20 = £31. Taxi B is cheaper, by £4."],
    "notes": "At 6 miles both cost £23. Beyond that taxi B is cheaper."},
   "hinge": {"q": "Plan A costs £8 plus £2 a month. Plan B costs £4 a month. Which inequality shows when plan B is cheaper?", "opts": ["4m < 8 + 2m", "4m > 8 + 2m", "8 + 2m < 4m", "4m < 10m"], "ans": "A", "fs": "30",
    "why": ["✓ plan B's cost is less than plan A's", "That's when plan B costs more", "That's when plan A is cheaper", "8 + 2m isn't 10m"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the bar model to solve 2x + 1 > x + 6.", "x > 5", ["Take x off both bars: x + 1 > 6", "Take 1 off both bars", "x > 5"],
        tw("Use the bar model to solve 3x + 2 > 2x + 7.", "x > 5", ["Take 2x off both bars: x + 2 > 7", "Take 2 off both bars", "x > 5"], graph=ibar2(3, 2, 2, 7, ">")),
        graph=ibar2(2, 1, 1, 6, ">")),
   item("LO1", "Solve 4x + 3 ≤ 3x + 8.", "x ≤ 5", ["Take 3x off both sides: x + 3 ≤ 8", "Take 3 off both sides", "x ≤ 5"],
        tw("Solve 5x + 2 ≤ 4x + 9.", "x ≤ 7", ["x + 2 ≤ 9", "Take 2 off", "x ≤ 7"])),
   item("LO1", "Solve 3x + 2 < x + 12.", "x < 5", ["Take x off: 2x + 2 < 12", "2x < 10", "x < 5"],
        tw("Solve 4x + 1 < 2x + 9.", "x < 4", ["2x + 1 < 9", "2x < 8", "x < 4"])),
   item("LO2", "Tickets cost £7 each. Zoe has at most £42. Write and solve an inequality for the number of tickets, t.", "7t ≤ 42, so t ≤ 6", ["At most: ≤", "7t ≤ 42", "t ≤ 6"],
        tw("Cakes cost £3 each. Ian has less than £24. Write and solve an inequality for the number of cakes, c.", "3c < 24, so c < 8", ["Less than: <", "3c < 24", "c < 8"])),
   item("LO2", "Ada has 3 bags of x sweets and 2 more. Bo has 1 bag and 12 more. Ada has more. Solve 3x + 2 > x + 12.", "x > 5", ["Take x off: 2x + 2 > 12", "2x > 10", "x > 5"],
        tw("Cy has 4 bags of x sweets and 1 more. Di has 2 bags and 11 more. Cy has more. Solve 4x + 1 > 2x + 11.", "x > 5", ["2x + 1 > 11", "2x > 10", "x > 5"]))],
  "silver": [
   item("LO1", "Solve x + 20 ≥ 5x + 4.", "x ≤ 4", ["Take x off: 20 ≥ 4x + 4", "16 ≥ 4x, so 4 ≥ x", "x ≤ 4"],
        tw("Solve 2x + 18 ≥ 5x + 6.", "x ≤ 4", ["18 ≥ 3x + 6", "12 ≥ 3x", "x ≤ 4"])),
   item("LO1", "Solve 6x − 5 > 2x + 9.", "x > 3.5", ["Take 2x off: 4x − 5 > 9", "4x > 14", "x > 3.5"],
        tw("Solve 5x − 2 > x + 8.", "x > 2.5", ["4x − 2 > 8", "4x > 10", "x > 2.5"])),
   item("LO2", "Taxi A: £8 plus £2 a mile. Taxi B: £4 a mile. For how many miles, m, is taxi A cheaper?", "8 + 2m < 4m, so m > 4", ["8 + 2m < 4m", "Take 2m off: 8 < 2m", "m > 4"],
        tw("Gym A: £24 plus £2 a visit. Gym B: £5 a visit. For how many visits, v, is gym A cheaper?", "24 + 2v < 5v, so v > 8", ["24 + 2v < 5v", "24 < 3v", "v > 8"])),
   item("LO2", "A rectangle is (3x + 1) cm long and (x + 9) cm wide. The length is more than the width. Solve for x.", "3x + 1 > x + 9, so x > 4", ["3x + 1 > x + 9", "2x + 1 > 9", "2x > 8, x > 4"],
        tw("A rectangle is (4x − 2) cm long and (2x + 6) cm wide. The length is more than the width. Solve for x.", "4x − 2 > 2x + 6, so x > 4", ["2x − 2 > 6", "2x > 8", "x > 4"])),
   item("LO1", "x is an integer and 5x + 2 < 3x + 11. What is the largest value x can take?", "4", ["2x + 2 < 11", "2x < 9, x < 4.5", "Largest integer: 4"],
        tw("x is an integer and 4x − 1 < x + 12. What is the largest value x can take?", "4", ["3x − 1 < 12", "3x < 13, x < 4.33…", "4"]))],
  "gold": [
   item("LO1", "Solve 3(x + 2) > x + 14.", "x > 4", ["3x + 6 > x + 14", "2x + 6 > 14", "2x > 8, x > 4"],
        tw("Solve 4(x − 1) ≤ 2x + 6.", "x ≤ 5", ["4x − 4 ≤ 2x + 6", "2x − 4 ≤ 6", "2x ≤ 10, x ≤ 5"])),
   item("LO2", "Ivy has £30 and saves £6 a week. Jay has £0 and saves £10 a week. After how many whole weeks does Jay have more than Ivy?", "8 weeks, because 10w > 30 + 6w gives w > 7.5",
        ["10w > 30 + 6w", "4w > 30, w > 7.5", "8 weeks"],
        tw("Kim has £27 and saves £4 a week. Lee has £0 and saves £7 a week. After how many whole weeks does Lee have more than Kim?", "10 weeks, because 7w > 27 + 4w gives w > 9", ["7w > 27 + 4w", "3w > 27, w > 9", "10 weeks"])),
   item("LO2", "Hire A costs £50 plus £20 a day. Hire B costs £30 plus £25 a day. For how many days is hire A cheaper? When do they cost the same?", "d > 4. They cost the same, £130, at 4 days",
        ["50 + 20d < 30 + 25d", "20 < 5d, d > 4", "At d = 4 both cost £130"],
        tw("Hire A costs £40 plus £15 a day. Hire B costs £10 plus £20 a day. For how many days is hire A cheaper? When do they cost the same?", "d > 6. They cost the same, £130, at 6 days", ["40 + 15d < 10 + 20d", "30 < 5d, d > 6", "At d = 6 both cost £130"])),
   item("LO1", "Zac solves 2x + 9 > 5x + 3 and gets x > 2. Test a value to show he is wrong, then solve it correctly.", "x = 3 gives 15 > 18, which is false. Take 2x off: 9 > 3x + 3, so 6 > 3x and x < 2",
        ["Test x = 3: 15 > 18 is false", "Take 2x off: 9 > 3x + 3", "6 > 3x, so x < 2"],
        tw("Ama solves 3x + 10 ≥ 5x + 4 and gets x ≥ 3. Show she is wrong, then solve it correctly.", "x = 4 gives 22 ≥ 24, which is false. Correct: x ≤ 3", ["Test x = 4: 22 ≥ 24 is false", "10 ≥ 2x + 4", "6 ≥ 2x, so x ≤ 3"])),
   item("LO2", "A square has side (x + 2) cm. An equilateral triangle has side (x + 5) cm. The square's perimeter is greater. Solve for x.", "4x + 8 > 3x + 15, so x > 7",
        ["Square: 4x + 8. Triangle: 3x + 15", "4x + 8 > 3x + 15", "x + 8 > 15, x > 7"],
        tw("A square has side (x + 1) cm. A regular pentagon has side x cm. The square's perimeter is greater. Solve for x.", "4x + 4 > 5x, so x < 4", ["4x + 4 > 5x", "Take 4x off: 4 > x", "x < 4"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 4x + 3 > 2x + 13.", "a": "x > 5"},
           {"q": "Taxi A costs £6 plus £2 a mile. Taxi B costs £5 a mile. For how many miles, m, is taxi A cheaper?", "a": "6 + 2m < 5m, so m > 2"}],
 "exitB": [{"q": "Solve 5x + 1 ≤ 3x + 9.", "a": "x ≤ 4"},
           {"q": "Gym A costs £20 plus £3 a visit. Gym B costs £5 a visit. For how many visits, v, is gym A cheaper?", "a": "20 + 3v < 5v, so v > 10"}],
 "plenary": {"q": "Why do we take the smaller number of x's off both sides?",
   "follow": "Next lesson: getting new inequalities from bar models, and which changes keep them true.",
   "graph": tbl(["inequality", "take off", "what's left"], [["3x + 1 < x + 9", "x", "2x + 1 < 9"], ["x + 12 > 3x + 2", "x", "12 > 2x + 2"], ["10 + 2n < 4n", "2n", "10 < 2n"]], widths=[7, 4, 6]),
   "notes": "Taking off the smaller x term leaves a positive number of x's, so we only ever divide by a positive number and the symbol never has to change."},
}
save(Ld, "u3-l6")
