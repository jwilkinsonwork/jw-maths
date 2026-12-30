# Builds u3-l3.json: Year 8 Unit 3 Lesson 3, Further inequalities (transforming inequalities by translating and scaling)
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
def T(lo, hi, a, b=0):
    """the ends of a·x + b when x runs from lo to hi (a > 0)"""
    assert a > 0
    return (a * lo + b, a * hi + b)
def U(lo, hi, a, b=0):
    """undo a·x + b: the ends for x when a·x + b runs from lo to hi"""
    return ((lo - b) / a, (hi - b) / a)
def nint(lo, lo_open, hi, hi_open):
    return [k for k in range(-100, 101) if (k > lo if lo_open else k >= lo) and (k < hi if hi_open else k <= hi)]
EQ = lambda p, q: all(abs(x - y) < 1e-9 for x, y in zip(p, q))

# ---------- checks ----------
# Do Now
assert 3 * 5 - 2 == 13 and 3 * 6 - 2 > 13 and not (3 * 5 - 2 > 13)       # 3x − 2 > 13: x > 5
assert 3 * 45 + 45 == 180                                                  # 2x + 30 + x + 15 = 180
assert 7 + 19 * 4 == 83 and 5 * 12 == 60
# cycle 1: translating
assert T(4, 4, 1, 2) == (6, 6) and T(-1, -1, 1, 5) == (4, 4)                # x > 4 → x + 2 > 6; x ≤ −1 → x + 5 ≤ 4
assert T(-2, 3, 1, 4) == (2, 7) and T(1, 6, 1, -3) == (-2, 3)
assert 9 - 5 == 4 and EQ(U(3, 8, 1, -2), (5, 10))
assert T(1, 4, 1, 3) == (4, 7)                                             # concept
assert T(2, 7, 1, 3) == (5, 10) and 1 + 4 == 5                             # mcqs
assert T(-1, 4, 1, 2) == (1, 6)                                            # misconception
assert T(3, 3, 1, 4) == (7, 7) and T(6, 6, 1, -2) == (4, 4) and T(1, 4, 1, 2) == (3, 6) and 8 - 3 == 5 and min(nint(-2, True, 3, True)) + 5 == 4
assert T(-3, 2, 1, 6) == (3, 8) and T(4, 9, 1, -7) == (-3, 2) and EQ(U(2, 6, 1, -3), (5, 9)) and len([k + 10 for k in nint(1, True, 6, True)]) == 4 and T(-1, 5, 1, 4) == (3, 9)
assert (9 - 2) == 7 and (2 + 5, 9 + 5) == (7, 14) and 2 - 3 == -1 and (5 - 2, 6 + 1) == (3, 7) and 9 - 4 == 5
assert T(-1, 5, 1, 3) == (2, 8)                                            # hinge 1
# cycle 2: scaling
assert T(1, 3, 2) == (2, 6)                                                # concept
assert T(1, 4, 3) == (3, 12) and T(-2, 1, 2) == (-4, 2)
assert EQ(U(6, 14, 2), (3, 7)) and 12 / 3 == 4
assert T(1, 3, 2, 1) == (3, 7) and T(0, 2, 3, -1) == (-1, 5)
assert T(2, 5, 3) == (6, 15) and [6, 3, 4, 3] == [6, 8 - 5, 4, 2 - -1]     # mcqs
assert T(1, 4, 2, 3) == (5, 11)                                            # misconception
assert T(1, 3, 2) == (2, 6) and 3 * 4 == 12 and 10 / 2 == 5 and T(0, 5, 2) == (0, 10) and (12 - 4) == 8
assert T(-3, 2, 4) == (-12, 8) and EQ(U(9, 21, 3), (3, 7)) and T(2, 5, 2, 1) == (5, 11) and (1 / 2, 4 / 2) == (0.5, 2) and max(3 * k - 1 for k in nint(0, True, 4, True)) == 8
assert T(-1, 3, 3, -2) == (-5, 7) and 4 * 5 == 20 and T(1, 5, 2)[1] - T(1, 5, 2)[0] == 8 and 7 - 0 == 7 and EQ(U(4, 12, 2, 2), (1, 5)) and 6 / 2 == 3 and 15 / 5 == 3
assert T(15, 25, 1.8, 32) == (59, 77) and not (80 <= 77) and 1.8 * 10 == 18  # problem
assert T(1, 4, 2, -1) == (1, 7)                                            # hinge 2
# practice
assert T(2, 2, 1, 6) == (8, 8) and T(5, 5, 1, -3) == (2, 2) and T(-4, 1, 1, 5) == (1, 6) and T(-2, 3, 1, 4) == (2, 7)
assert T(1, 6, 2) == (2, 12) and T(0, 3, 4) == (0, 12) and 18 / 3 == 6 and 35 / 5 == 7 and T(-2, 1, 1, 3) == (1, 4) and T(0, 4, 1, -2) == (-2, 2)
assert EQ(U(5, 9, 1, -4), (9, 13)) and EQ(U(-1, 4, 1, 6), (-7, -2)) and T(-2, 4, 3, 1) == (-5, 13) and T(1, 5, 2, -3) == (-1, 7)
assert EQ(U(10, 18, 2, 4), (3, 7)) and EQ(U(7, 19, 3, -2), (3, 7)) and (12, 10) == (3 * 4, 11 - 1) and (10, 9) == (2 * 6 - 2 * 1, 9 - 0)
assert [k + 4 for k in nint(-3, True, 2, False)] == [2, 3, 4, 5, 6] and [k - 6 for k in nint(0, False, 4, True)] == [-6, -5, -4, -3]
assert (4 - 3, 10 - 3) == (1, 7) and (-2 + 5, 3 + 5) == (3, 8) and 5 / 1 == 5 and 20 / 4 == 5 and 3 / 2 == 1.5 and 9 / 6 == 1.5
assert -2 < -1 and (-3, -1) == (-3, -1) and T(2, 10, 2.5, 4) == (9, 29) and T(1, 6, 3, 5) == (8, 23)
# exit tickets
assert T(-2, 3, 1, 4) == (2, 7) and T(1, 5, 3, -2) == (1, 13) and T(-5, 0, 1, 7) == (2, 7) and T(2, 4, 2, 3) == (7, 11)

NL1 = inl(-1, 8, btw(1, True, 4, False, label="x"))
NL2 = inl(0, 7, btw(1, False, 3, True, label="x"))

Ld = {
 "id": "U3-L3", "unit": "Year 8 · Forming and solving inequalities", "title": "Further inequalities",
 "objectives": [
  {"n": "1", "short": "Translating", "head": "Translating inequalities",
   "text": "I can add or subtract a number to an inequality, show the new set on a number line, and explain why its width stays the same.",
   "pos": "Understand transforming inequalities (scaling and translating); be able to represent transformed inequalities on a number line", "cycle": "Part 1"},
  {"n": "2", "short": "Scaling", "head": "Scaling inequalities",
   "text": "I can multiply or divide an inequality by a positive number, show the new set on a number line, and compare the sets of different inequalities.",
   "pos": "Experience modifying and comparing inequalities; experience conjecturing, generalising and explaining relationships between inequalities", "cycle": "Part 2"}],
 "timing": TIMING("translating inequalities", "scaling inequalities"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Inequalities on a number line", "remind": "Open circle: the number is left out. Filled circle: it is in.", "eg": "1 < x ≤ 4: open at 1, filled at 4"},
  {"title": "Negative numbers", "remind": "Adding moves right; subtracting moves left.", "eg": "−2 + 5 = 3; 1 − 4 = −3"},
  {"title": "Testing values", "remind": "Substitute a value to see whether it satisfies an inequality.", "eg": "x = 3: 2x + 1 = 7"}],
 "explore": {"title": "the transformer",
  "intro": "A guided investigation, then free play. The top line shows a set for x. Choose a value of x and watch where it goes on the bottom line after the change. Test the ends, then see the new set.",
  "prompts": ["Where do the two ends go?", "Does the new set have the same width? Why?", "Do the symbols (open and filled circles) change?", "What happens to the width when you multiply by 2? By 3?"]},
 "keywords": [KW["transform"], KW["translate"], KW["scale factor"], KW["equivalent"], KW["conjecture"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L2 Inequalities and substitution", "q": "Find the solution set of 3x − 2 > 13.", "a": "x > 5"},
  {"tag": "LAST WEEK · Y8 U2 L7 Solving geometric problems", "q": "Two angles on a straight line are 2x + 30 and x + 15. Find x.", "a": "x = 45"},
  {"tag": "LAST MONTH · Y8 U1 L3 Generalising linear sequences", "q": "Find the 20th term of 7, 11, 15, 19, …", "a": "7 + 19 × 4 = 83"},
  {"tag": "LAST YEAR · Y7 U3 L7 Number grids", "q": "A 5-column number grid starts at 1. Its last column is 5, 10, 15, … What number is in row 12 of that column?", "a": "5 × 12 = 60"}],
 "cycles": [
  {"short": "Translating", "title": "Translating inequalities", "los": "Objective 1", "sectionAnim": "translate",
   "concept": {"title": "Add the same number to every value",
    "points": ["If 1 < x ≤ 4, then x + 3 is 3 more than every value of x: 4 < x + 3 ≤ 7.",
               "Add (or subtract) the number at both ends. The symbols stay the same.",
               "The set moves along the number line but keeps its width: both are 3 wide."],
    "key": "Add or subtract at both ends; keep the symbols",
    "graph": inl(0, 8, btw(1, True, 4, False, label="x"), btw(4, True, 7, False, label="x + 3")),
    "notes": "Ask: is 4 in the set for x + 3? Only if x = 1 were allowed, and it isn't."},
   "pairs": [
    {"change": "one end.",
     "method": {"title": "Translate", "steps": [["Add the number to the boundary.", "4 + 2 = 6"], ["Keep the symbol.", ">"], ["Write the new inequality.", "x + 2 > 6"]]},
     "ido": {"q": "x > 4. Write an inequality for x + 2.", "steps": ["Add 2 to the boundary: 4 + 2 = 6", "The symbol stays >", "x + 2 > 6"]},
     "wedo": {"q": "x ≤ −1. Write an inequality for x + 5.", "steps": ["−1 + 5 = 4", "The symbol stays ≤", "x + 5 ≤ 4"]}},
    {"change": "two ends.",
     "method": {"title": "Both ends", "steps": [["Add to the left end.", "−2 + 4 = 2"], ["Add to the right end.", "3 + 4 = 7"], ["Keep both symbols.", "2 ≤ x + 4 < 7"]]},
     "ido": {"q": "−2 ≤ x < 3. Write an inequality for x + 4.", "steps": ["Left end: −2 + 4 = 2", "Right end: 3 + 4 = 7", "2 ≤ x + 4 < 7"],
             "graph": inl(-3, 8, btw(-2, False, 3, True, label="x"), btw(2, False, 7, True, label="x + 4"))},
     "wedo": {"q": "1 < x ≤ 6. Write an inequality for x − 3.", "steps": ["Left end: 1 − 3 = −2", "Right end: 6 − 3 = 3", "−2 < x − 3 ≤ 3"]}},
    {"change": "working back to x.",
     "method": {"title": "Undo it", "steps": [["Do the opposite to every part.", "subtract 5"], ["Work out the boundary.", "9 − 5 = 4"], ["Write the inequality for x.", "x < 4"]]},
     "ido": {"q": "x + 5 < 9. Write the inequality for x.", "steps": ["Subtract 5 from both sides", "9 − 5 = 4", "x < 4"]},
     "wedo": {"q": "3 ≤ x − 2 < 8. Write the inequality for x.", "steps": ["Add 2 to every part", "3 + 2 = 5 and 8 + 2 = 10", "5 ≤ x < 10"]}}],
   "cloze": {"text": "Adding the same number to every value {translates} the set along the number line. The symbols stay the {same}, and the width of the set does not {change}.",
             "extra": ["scales", "double", "reverse"]},
   "mcqs": [
    {"q": "2 < x < 7. Which inequality is true for x + 3?", "opts": ["5 < x + 3 < 10", "2 < x + 3 < 10", "5 < x + 3 < 7", "6 < x + 3 < 21"], "ans": "A",
     "why": ["✓ 3 added to both ends", "Only the right end moved", "Only the left end moved", "Multiplied by 3 instead of adding"], "notes": ""},
    {"q": "x − 4 ≥ 1. Which is the inequality for x?", "opts": ["x ≥ 5", "x ≥ −3", "x ≤ 5", "x ≥ 1"], "ans": "A",
     "why": ["✓ add 4 to undo the − 4", "Took 4 away again instead of adding it", "Adding doesn't turn the symbol round", "The − 4 hasn't been undone"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "−1 ≤ x < 4. Write an inequality for x + 2.",
     "lines": ["Left end: −1 + 2 = 1", "So 1 ≤ x + 2 < 4", "The set goes from 1 to 4"], "wrong": 1,
     "why": "Every value goes up by 2, the right end too: 4 + 2 = 6. Leo's set is 3 wide, but the set for x is 5 wide.",
     "fix": ["Left end: −1 + 2 = 1", "Right end: 4 + 2 = 6", "1 ≤ x + 2 < 6"], "notes": "Check the width: a translated set is the same width as the set for x."}],
   "activity": {"title": "Translating inequalities", "mins": 7,
    "tiers": {"green": [
       {"q": "x > 3. Write an inequality for x + 4.", "a": "x + 4 > 7"},
       {"q": "x ≤ 6. Write an inequality for x − 2.", "a": "x − 2 ≤ 4"},
       {"q": "The number line shows 1 < x ≤ 4. Write an inequality for x + 2.", "a": "3 < x + 2 ≤ 6"},
       {"q": "x + 3 > 8. Write the inequality for x.", "a": "x > 5"},
       {"q": "x is an integer and −2 < x < 3. What is the smallest value x + 5 can take?", "a": "4"}],
     "yellow": [
       {"q": "−3 ≤ x < 2. Write an inequality for x + 6.", "a": "3 ≤ x + 6 < 8"},
       {"q": "4 < x ≤ 9. Write an inequality for x − 7.", "a": "−3 < x − 7 ≤ 2"},
       {"q": "2 ≤ x − 3 < 6. Write the inequality for x.", "a": "5 ≤ x < 9"},
       {"q": "x is an integer and 1 < x < 6. How many different values can x + 10 take?", "a": "4 (they are 12, 13, 14 and 15)"},
       {"q": "y = x + 4 and −1 < x ≤ 5. Write an inequality for y.", "a": "3 < y ≤ 9"}],
     "red": [
       {"q": "The set for x is 7 units wide. How wide is the set for x + 8?", "a": "7"},
       {"q": "a < x + 5 < b is the same set as 2 < x < 9. Find a and b.", "a": "a = 7, b = 14"},
       {"q": "−4 ≤ x ≤ 2 and y = x − 3. What is the largest value y can take?", "a": "−1"},
       {"q": "x + 2 > 5 and x − 1 < 6. Write one inequality for x.", "a": "3 < x < 7"},
       {"q": "x + k ≥ 9 is equivalent to x ≥ 4. Find k.", "a": "5"}]},
    "graph": {"tier": "green", **NL1}},
   "hinge": {"q": "−1 < x ≤ 5. Which inequality describes x + 3?", "opts": ["2 < x + 3 ≤ 8", "−1 < x + 3 ≤ 8", "2 ≤ x + 3 < 8", "−4 < x + 3 ≤ 2"], "ans": "A", "fs": "30",
    "why": ["✓ 3 added to both ends, symbols kept", "Only the right end moved", "The symbols have swapped", "Took 3 away instead of adding"], "notes": ""}},
  {"short": "Scaling", "title": "Scaling inequalities", "los": "Objective 2", "sectionAnim": "scale",
   "concept": {"title": "Multiply every value by the same number",
    "points": ["If 1 < x ≤ 3, then 2x is double every value of x: 2 < 2x ≤ 6.",
               "Multiply (or divide) both ends by the same positive number. The symbols stay the same.",
               "The width is multiplied too: the set for x is 2 wide, the set for 2x is 4 wide. To compare sets, draw them on one number line."],
    "key": "Multiply both ends by the scale factor; keep the symbols",
    "graph": inl(0, 7, btw(1, True, 3, False, label="x"), btw(2, True, 6, False, label="2x")),
    "notes": "Two steps, like 2x + 1: scale first, then translate."},
   "pairs": [
    {"change": "multiplying.",
     "method": {"title": "Scale", "steps": [["Multiply the left end.", "3 × 1 = 3"], ["Multiply the right end.", "3 × 4 = 12"], ["Keep both symbols.", "3 < 3x ≤ 12"]]},
     "ido": {"q": "1 < x ≤ 4. Write an inequality for 3x.", "steps": ["Left end: 3 × 1 = 3", "Right end: 3 × 4 = 12", "3 < 3x ≤ 12"]},
     "wedo": {"q": "−2 ≤ x < 1. Write an inequality for 2x.", "steps": ["Left end: 2 × (−2) = −4", "Right end: 2 × 1 = 2", "−4 ≤ 2x < 2"]}},
    {"change": "working back to x.",
     "method": {"title": "Divide", "steps": [["Divide every part by the number with x.", "÷ 2"], ["Work out each end.", "6 ÷ 2 = 3, 14 ÷ 2 = 7"], ["Keep the symbols.", "3 < x ≤ 7"]]},
     "ido": {"q": "6 < 2x ≤ 14. Write the inequality for x.", "steps": ["Divide every part by 2", "6 ÷ 2 = 3 and 14 ÷ 2 = 7", "3 < x ≤ 7"]},
     "wedo": {"q": "3x ≥ 12. Write the inequality for x.", "steps": ["Divide both sides by 3", "12 ÷ 3 = 4", "x ≥ 4"]}},
    {"change": "two steps.",
     "method": {"title": "Scale, then translate", "steps": [["Scale both ends.", "2 ≤ 2x < 6"], ["Then translate both ends.", "+ 1"], ["Write the new inequality.", "3 ≤ 2x + 1 < 7"]]},
     "ido": {"q": "1 ≤ x < 3. Write an inequality for 2x + 1.", "steps": ["Scale: 2 ≤ 2x < 6", "Translate: add 1 to both ends", "3 ≤ 2x + 1 < 7"],
             "graph": inl(0, 8, btw(1, False, 3, True, label="x"), btw(3, False, 7, True, label="2x + 1"))},
     "wedo": {"q": "0 < x ≤ 2. Write an inequality for 3x − 1.", "steps": ["Scale: 0 < 3x ≤ 6", "Translate: subtract 1 from both ends", "−1 < 3x − 1 ≤ 5"]}}],
   "cloze": {"text": "Multiplying every value by the same positive number {scales} the set. The symbols stay the same, but the width is multiplied by the scale {factor}. To compare two sets, draw them on the same number {line}.",
             "extra": ["translates", "reverses", "integer"]},
   "mcqs": [
    {"q": "2 ≤ x < 5. Which inequality is true for 3x?", "opts": ["6 ≤ 3x < 15", "6 ≤ 3x < 5", "5 ≤ 3x < 8", "6 < 3x ≤ 15"], "ans": "A",
     "why": ["✓ both ends × 3, symbols kept", "Only the left end was multiplied", "Added 3 instead of multiplying", "The symbols have swapped"], "notes": ""},
    {"q": "Which set is the widest?", "opts": ["2x, when 0 < x < 3", "x + 5, when 0 < x < 3", "x, when 0 < x < 4", "x − 2, when 1 < x < 4"], "ans": "A",
     "why": ["✓ 0 < 2x < 6 is 6 wide", "5 < x + 5 < 8 is 3 wide", "4 wide", "−1 < x − 2 < 2 is 3 wide"], "notes": "Translating keeps the width; scaling multiplies it."}],
   "miscons": [
    {"who": "Mia", "task": "1 < x < 4. Write an inequality for 2x + 3.",
     "lines": ["Left end: 2 × 1 + 3 = 5", "Right end: 2 × 4 = 8", "5 < 2x + 3 < 8"], "wrong": 1,
     "why": "Every value is doubled and then has 3 added, the right end too: 2 × 4 + 3 = 11.",
     "fix": ["Left end: 2 × 1 + 3 = 5", "Right end: 2 × 4 + 3 = 11", "5 < 2x + 3 < 11"], "notes": "Do exactly the same to both ends."}],
   "activity": {"title": "Scaling inequalities", "mins": 7,
    "tiers": {"green": [
       {"q": "The number line shows 1 ≤ x < 3. Write an inequality for 2x.", "a": "2 ≤ 2x < 6"},
       {"q": "x > 4. Write an inequality for 3x.", "a": "3x > 12"},
       {"q": "2x ≤ 10. Write the inequality for x.", "a": "x ≤ 5"},
       {"q": "0 < x < 5. Write an inequality for 2x.", "a": "0 < 2x < 10"},
       {"q": "1 < x < 3. How wide is the set for 4x?", "a": "8: 4 < 4x < 12"}],
     "yellow": [
       {"q": "−3 < x ≤ 2. Write an inequality for 4x.", "a": "−12 < 4x ≤ 8"},
       {"q": "9 ≤ 3x < 21. Write the inequality for x.", "a": "3 ≤ x < 7"},
       {"q": "2 < x < 5. Write an inequality for 2x + 1.", "a": "5 < 2x + 1 < 11"},
       {"q": "1 ≤ x ≤ 4. Write an inequality for x ÷ 2.", "a": "0.5 ≤ x ÷ 2 ≤ 2"},
       {"q": "x is an integer and 0 < x < 4. What is the largest value 3x − 1 can take?", "a": "8"}],
     "red": [
       {"q": "−1 ≤ x < 3 and y = 3x − 2. Write an inequality for y.", "a": "−5 ≤ y < 7"},
       {"q": "The set for x is 4 units wide. How wide is the set for 5x + 2?", "a": "20"},
       {"q": "Which set is wider: 2x when 1 < x < 5, or x + 10 when 0 < x < 7? By how much?", "a": "2x: 8 wide against 7, so by 1"},
       {"q": "4 < 2x + 2 ≤ 12. Write the inequality for x.", "a": "1 < x ≤ 5"},
       {"q": "k is positive, and 2 < x < 5 gives 6 < kx < 15. Find k.", "a": "3"}]},
    "graph": {"tier": "green", **NL2}},
   "problem": {"title": "The greenhouse",
    "context": "A greenhouse must stay between 15 °C and 25 °C, so 15 ≤ C ≤ 25. Its display shows Fahrenheit: F = 1.8C + 32.",
    "question": "(a) Write the inequality for F. (b) The display shows 80 °F. Is that safe? (c) The safe range is 10 °C wide. How wide is it in °F?",
    "think": ["F = 1.8C + 32 scales by 1.8, then translates by 32: do both to each end.", "Compare 80 with your two ends.", "Translating doesn't change the width; scaling multiplies it."],
    "graph": tbl(["C (°C)", "F (°F)"], [[0, 32], [10, 50], [20, 68]], widths=[5, 5]),
    "answer": ["(a) Do it to both ends: 1.8 × 15 + 32 = 59 and 1.8 × 25 + 32 = 77, so 59 ≤ F ≤ 77.", "(b) No: 80 is above 77.", "(c) Scale the width: 10 × 1.8 = 18 °F. The + 32 moves the range but doesn't change its width."],
    "notes": "Check (c) with the ends: 77 − 59 = 18."},
   "hinge": {"q": "1 ≤ x < 4. Which inequality describes 2x − 1?", "opts": ["1 ≤ 2x − 1 < 7", "1 ≤ 2x − 1 < 8", "0 ≤ 2x − 1 < 3", "2 ≤ 2x − 1 < 8"], "ans": "A", "fs": "30",
    "why": ["✓ × 2 then − 1 at both ends", "The right end wasn't translated", "Translated but didn't scale", "Scaled but didn't translate"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "x ≥ 2. Write an inequality for x + 6.", "x + 6 ≥ 8", ["2 + 6 = 8", "The symbol stays ≥", "x + 6 ≥ 8"],
        tw("x < 5. Write an inequality for x − 3.", "x − 3 < 2", ["5 − 3 = 2", "The symbol stays <", "x − 3 < 2"])),
   item("LO1", "−4 < x ≤ 1. Write an inequality for x + 5.", "1 < x + 5 ≤ 6", ["Left end: −4 + 5 = 1", "Right end: 1 + 5 = 6", "1 < x + 5 ≤ 6"],
        tw("−2 ≤ x < 3. Write an inequality for x + 4.", "2 ≤ x + 4 < 7", ["−2 + 4 = 2", "3 + 4 = 7", "2 ≤ x + 4 < 7"])),
   item("LO2", "1 < x < 6. Write an inequality for 2x.", "2 < 2x < 12", ["Left end: 2 × 1 = 2", "Right end: 2 × 6 = 12", "2 < 2x < 12"],
        tw("0 ≤ x ≤ 3. Write an inequality for 4x.", "0 ≤ 4x ≤ 12", ["4 × 0 = 0", "4 × 3 = 12", "0 ≤ 4x ≤ 12"])),
   item("LO2", "3x > 18. Write the inequality for x.", "x > 6", ["Divide both sides by 3", "18 ÷ 3 = 6", "x > 6"],
        tw("5x ≤ 35. Write the inequality for x.", "x ≤ 7", ["Divide by 5", "35 ÷ 5 = 7", "x ≤ 7"])),
   item("LO1", "The number line shows −2 ≤ x < 1. Write an inequality for x + 3.", "1 ≤ x + 3 < 4", ["Left end: −2 + 3 = 1", "Right end: 1 + 3 = 4", "1 ≤ x + 3 < 4"],
        tw("The number line shows 0 < x ≤ 4. Write an inequality for x − 2.", "−2 < x − 2 ≤ 2", ["0 − 2 = −2", "4 − 2 = 2", "−2 < x − 2 ≤ 2"], graph=inl(-1, 5, btw(0, True, 4, False, label="x"))),
        graph=inl(-3, 2, btw(-2, False, 1, True, label="x")))],
  "silver": [
   item("LO1", "5 ≤ x − 4 < 9. Write the inequality for x.", "9 ≤ x < 13", ["Add 4 to every part", "5 + 4 = 9 and 9 + 4 = 13", "9 ≤ x < 13"],
        tw("−1 < x + 6 ≤ 4. Write the inequality for x.", "−7 < x ≤ −2", ["Subtract 6 from every part", "−1 − 6 = −7 and 4 − 6 = −2", "−7 < x ≤ −2"])),
   item("LO2", "−2 ≤ x < 4. Write an inequality for 3x + 1.", "−5 ≤ 3x + 1 < 13", ["Scale: −6 ≤ 3x < 12", "Translate: add 1 to both ends", "−5 ≤ 3x + 1 < 13"],
        tw("1 < x ≤ 5. Write an inequality for 2x − 3.", "−1 < 2x − 3 ≤ 7", ["Scale: 2 < 2x ≤ 10", "Translate: subtract 3", "−1 < 2x − 3 ≤ 7"])),
   item("LO2", "10 < 2x + 4 ≤ 18. Write the inequality for x.", "3 < x ≤ 7", ["Subtract 4: 6 < 2x ≤ 14", "Divide by 2", "3 < x ≤ 7"],
        tw("7 ≤ 3x − 2 < 19. Write the inequality for x.", "3 ≤ x < 7", ["Add 2: 9 ≤ 3x < 21", "Divide by 3", "3 ≤ x < 7"])),
   item("LO2", "Which set is wider, and by how much: 3x when 0 < x < 4, or x + 7 when 1 < x < 11?", "3x: 12 wide against 10, so by 2", ["0 < 3x < 12 is 12 wide", "8 < x + 7 < 18 is 10 wide", "3x, by 2"],
        tw("Which set is wider, and by how much: 2x when 1 < x < 6, or x − 5 when 0 < x < 9?", "2x: 10 wide against 9, so by 1", ["2 < 2x < 12 is 10 wide", "−5 < x − 5 < 4 is 9 wide", "2x, by 1"])),
   item("LO1", "x is an integer and −3 < x ≤ 2. List the values x + 4 can take.", "2, 3, 4, 5, 6", ["x can be −2, −1, 0, 1, 2", "Add 4 to each", "2, 3, 4, 5, 6"],
        tw("x is an integer and 0 ≤ x < 4. List the values x − 6 can take.", "−6, −5, −4, −3", ["x can be 0, 1, 2, 3", "Subtract 6 from each", "−6, −5, −4, −3"]))],
  "gold": [
   item("LO1", "a < x − 3 < b is the same set as 4 < x < 10. Find a and b.", "a = 1, b = 7", ["x − 3 is 3 less than x", "4 − 3 = 1 and 10 − 3 = 7", "a = 1, b = 7"],
        tw("a ≤ x + 5 < b is the same set as −2 ≤ x < 3. Find a and b.", "a = 3, b = 8", ["Add 5 to each end", "−2 + 5 = 3, 3 + 5 = 8", "a = 3, b = 8"])),
   item("LO2", "k is positive, and 1 < x < 4 gives 5 < kx < 20. Find k.", "k = 5", ["k × 1 = 5", "Check: 5 × 4 = 20", "k = 5"],
        tw("k is positive, and 2 ≤ x ≤ 6 gives 3 ≤ kx ≤ 9. Find k.", "k = 1.5", ["k × 2 = 3", "k = 1.5", "Check: 1.5 × 6 = 9"])),
   item("LO2", "Kim says: if 1 < x < 3, then −1 < −x < −3. Test x = 2 to show she is wrong, then write the correct inequality.", "−x = −2, but −1 < −2 is false. Correct: −3 < −x < −1",
        ["x = 2 gives −x = −2", "−1 < −2 is false, so Kim is wrong", "Multiplying by −1 turns the order round: −3 < −x < −1"],
        tw("Ben says: if 2 < x < 5, then −2 < −x < −5. Show he is wrong and write the correct inequality.", "x = 3 gives −x = −3, and −2 < −3 is false. Correct: −5 < −x < −2", ["Try x = 3: −x = −3", "−2 < −3 is false", "−5 < −x < −2"])),
   item("LO2", "A taxi charges £2.50 a mile plus £4. Journeys are 2 to 10 miles long. Write an inequality for the cost, £C.", "9 ≤ C ≤ 29", ["C = 2.5m + 4 and 2 ≤ m ≤ 10", "2.5 × 2 + 4 = 9 and 2.5 × 10 + 4 = 29", "9 ≤ C ≤ 29"],
        tw("A taxi charges £3 a mile plus £5. Journeys are 1 to 6 miles long. Write an inequality for the cost, £C.", "8 ≤ C ≤ 23", ["C = 3m + 5", "3 + 5 = 8 and 18 + 5 = 23", "8 ≤ C ≤ 23"])),
   item("LO1", "Make a conjecture about the width of the set for x + k compared with the set for x. Test it with 1 < x < 5 and k = 3, then explain why it is always true.", "The width stays the same: 1 < x < 5 and 4 < x + 3 < 8 are both 4 wide. Both ends move by k, so the gap between them doesn't change.",
        ["Conjecture: x + k has the same width as x", "4 < x + 3 < 8: 8 − 4 = 4, the same as 5 − 1", "Both ends go up by k, so (b + k) − (a + k) = b − a"],
        tw("Make a conjecture about the width of the set for 2x compared with the set for x. Test it with 1 < x < 4.", "The width doubles: 3 wide becomes 6 wide (2 < 2x < 8)", ["Conjecture: the width doubles", "2 < 2x < 8 is 6 wide", "3 × 2 = 6"]))]},
 "exitWritten": True,
 "exitA": [{"q": "−2 ≤ x < 3. Write an inequality for x + 4.", "a": "2 ≤ x + 4 < 7"},
           {"q": "1 < x ≤ 5. Write an inequality for 3x − 2.", "a": "1 < 3x − 2 ≤ 13"}],
 "exitB": [{"q": "−5 < x ≤ 0. Write an inequality for x + 7.", "a": "2 < x + 7 ≤ 7"},
           {"q": "2 ≤ x < 4. Write an inequality for 2x + 3.", "a": "7 ≤ 2x + 3 < 11"}],
 "plenary": {"q": "When you transform an inequality, what stays the same and what changes?",
   "follow": "Next lesson: solving inequalities with bar models and written methods.",
   "graph": tbl(["transform", "−1 < x ≤ 2 becomes", "width"], [["x + 3", "2 < x + 3 ≤ 5", "3"], ["2x", "−2 < 2x ≤ 4", "6"]], widths=[5, 8, 4]),
   "notes": "The symbols stay the same for adding, subtracting and multiplying by a positive number. Translating keeps the width; scaling multiplies it."},
}
save(Ld, "u3-l3")
