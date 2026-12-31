# Builds u3-l2.json: Year 8 Unit 3 Lesson 2, Inequalities and substitution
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
def sat(f, op, x): return OPS[op](f(x), 0)  # f(x) is left − right
def solset(f, op, lo=-30, hi=30, step=0.25):
    """the solution set of left − right (op) 0, found by testing: (boundary, symbol)"""
    xs = [lo + i * step for i in range(int((hi - lo) / step) + 1)]
    yes = [x for x in xs if sat(f, op, x)]
    assert yes and len(yes) < len(xs)
    if all(x > min(yes) - 1e-9 for x in yes) and max(yes) == hi:  # true above
        b = min(yes) if OPS[op](0, 0) else max(x for x in xs if not sat(f, op, x))
        return b, ("≥" if sat(f, op, b) else ">")
    b = max(yes) if OPS[op](0, 0) else min(x for x in xs if not sat(f, op, x))
    return b, ("≤" if sat(f, op, b) else "<")
def S_(f, op, want): assert solset(f, op) == want, (solset(f, op), want)

# ---------- checks ----------
# cycle 1: testing values
assert sat(lambda x: 3 * x - 4 - 12, ">", 6) and not sat(lambda x: 5 - 2 * x - 8, "≤", -2)
assert sat(lambda x: (2 * x + 5) - (3 * x + 2), "<", 4) and not sat(lambda x: (4 * x - 1) - (x + 9), "≥", 3)
assert not (2 * -1 > -1) and not (0 + 5 > 5)
assert 2 * 5 + 1 == 11 and sat(lambda x: 2 * x + 1 - 9, ">", 5) and sat(lambda x: 4 * x - 2 - 10, "≥", 3) and 3 - (-2) == 5
assert [x for x in (1, 2, 3, 4) if x + 6 > 8][0] == 3
assert not sat(lambda x: 3 * x - 5 - 16, ">", 7) and sat(lambda x: 2 * x + 9 - 4, "≤", -3)
assert (2 * 6 + 3, 3 * 6 - 4) == (15, 14) and not (15 < 14) and 3 * 4 + 2 * -1 == 10
assert min(x for x in range(0, 20) if 5 * x - 3 > 20) == 5
assert all(not (3 * x > x) for x in range(-20, 1)) and not any(x + 3 > 10 and 2 * x < 12 for x in [i / 4 for i in range(-100, 100)])
assert len([x for x in range(1, 11) if 3 * x - 7 > 11]) == 4 and max(b for b in range(-20, 20) if 2 * 3 + b < 15) == 8
S_(lambda x: x + 4 - 7, ">", (3, ">"))
assert not (2 * 3 - 1 >= 7) and all(2 * x - 1 >= 7 for x in (4, 5, 10))                      # hinge 1
assert 4 * 6 - 3 > 17 and not (4 * 5 - 3 > 17)                                                 # mcq 1
assert 2 * -3 < -5 and not (-3 + 4 < 0) and not (3 < 2) and not (9 < 9)                       # mcq 2
# cycle 2: finding the set
S_(lambda x: x + 5 - 8, ">", (3, ">")); S_(lambda x: x - 2 - 4, "≤", (6, "≤"))
S_(lambda x: 3 * x - 1 - 11, "≤", (4, "≤")); S_(lambda x: 4 * x + 2 - 10, ">", (2, ">"))
S_(lambda x: 10 - x - 6, ">", (4, "<")); S_(lambda x: 12 - 2 * x - 4, "≥", (4, "≤"))
S_(lambda x: 2 * x + 3 - 11, ">", (4, ">")); S_(lambda x: 9 - x - 5, ">", (4, "<"))
S_(lambda x: x + 2 - 5, ">", (3, ">")); S_(lambda x: x + 6 - 9, "≥", (3, "≥")); S_(lambda x: 2 * x - 14, "<", (7, "<"))
assert [x for x in range(1, 10) if 3 * x < 13] == [1, 2, 3, 4]
S_(lambda x: 4 * x - 3 - 13, ">", (4, ">")); S_(lambda x: 5 * x + 2 - 27, "≤", (5, "≤")); S_(lambda x: 15 - x - 9, "≥", (6, "≤")); S_(lambda x: 3 * x + 4 - 1, "<", (-1, "<"))
assert len([x for x in range(-10, 10) if 1 < 2 * x < 11]) == 5
S_(lambda x: 20 - 3 * x - 5, ">", (5, "<")); assert max(x for x in range(-10, 20) if 7 * x + 3 < 50) == 6
assert 2 * 4 + 7 == 15 and len([x for x in range(-10, 10) if 2 * x > 3 and x + 1 <= 5]) == 3 and max(m for m in range(0, 30) if 3 + 2 * m <= 15) == 6
assert max(n for n in range(0, 40) if 90 + 35 * n <= 800) == 20 and 90 + 35 * 21 == 825             # problem
S_(lambda x: 7 - x - 3, "<", (4, ">")); S_(lambda x: x + 7 - 10, "≥", (3, "≥")); assert 5 * 5 - 4 == 21   # hinge 2, mcqs
# practice and exit tickets
assert 5 * 4 - 6 == 14 and 4 * 3 + 1 == 13 and 3 - 4 * -2 == 11 and 2 - 5 * -1 == 7
S_(lambda x: x + 9 - 15, ">", (6, ">")); S_(lambda x: x - 3 - 8, "≤", (11, "≤")); S_(lambda x: 3 * x - 21, "≤", (7, "≤")); S_(lambda x: 5 * x - 30, ">", (6, ">"))
assert [x for x in range(1, 10) if 2 * x + 1 < 10] == [1, 2, 3, 4] and [x for x in range(1, 10) if 3 * x - 2 <= 10] == [1, 2, 3, 4]
assert 2 * 5 - 3 * -2 == 16 and 4 * 3 - -4 == 16
S_(lambda x: 6 * x - 5 - 19, "≥", (4, "≥")); S_(lambda x: 4 * x + 7 - 31, "<", (6, "<")); S_(lambda x: 18 - 2 * x - 8, ">", (5, "<")); S_(lambda x: 11 - 3 * x - 2, "≤", (3, "≥"))
assert 4 * 2.5 - 3 == 7 and 6 * 1.5 + 1 == 10
assert len([x for x in range(-10, 10) if 3 <= 2 * x + 1 < 13]) == 5 and len([x for x in range(-10, 10) if 1 < 3 * x - 2 <= 13]) == 4
assert 3 * 5 - 4 == 11 and 4 * 6 + 6 == 30
assert [x for x in range(-10, 20) if 3 * x + 1 > 7 and 2 * x - 3 <= 9] == [3, 4, 5, 6] and [x for x in range(-10, 20) if 2 * x - 1 > 3 and x + 4 < 10] == [3, 4, 5]
assert max(h for h in range(0, 20) if 40 + 25 * h <= 150) == 4 and max(h for h in range(0, 20) if 30 + 15 * h <= 100) == 4
assert 2 * 7 - 3 > 8 and 10 - 2 * 2 > 3
assert 4 * 3 - 5 == 7 and 1 - 3 * -2 == 7; S_(lambda x: 2 * x + 5 - 17, "<", (6, "<")); S_(lambda x: 3 * x - 4 - 11, "≥", (5, "≥"))
# Do Now
assert len(ints(btw(-3, True, 2, False))) == 5 and 7 - 2 * 5 == 5 - 8 and 7 * 3 + 2 == 23

TEST1 = tbl(["x", "2x + 3", "> 11?"], [[3, 9, "no"], [4, 11, "no"], [5, 13, "yes"]], widths=[4, 7, 6])
TBL_G1 = tbl(["x", "4", "5"], [["2x + 1", 9, "?"]], widths=[7, 4, 4])

Ld = {
 "id": "U3-L2", "unit": "Year 8 · Forming and solving inequalities", "title": "Inequalities and substitution",
 "objectives": [
  {"n": "1", "short": "Testing values", "head": "Testing values",
   "text": "I can substitute a value into an inequality to decide whether it satisfies it, and use a counterexample to show a statement is not always true.",
   "pos": "Understand that inequalities can be satisfied or not satisfied (violated) by different variable values; be able to use substitution to test if values satisfy an inequality; experience convincing others that inequalities are (or are not) satisfied", "cycle": "Part 1"},
  {"n": "2", "short": "The solution set", "head": "Finding the solution set",
   "text": "I can find the boundary by testing values, and write all the values that satisfy a simple inequality as an inequality in x.",
   "pos": "Be able to find and express sets of values that satisfy simple inequalities", "cycle": "Part 2"}],
 "timing": TIMING("testing values", "finding the solution set"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Substituting into expressions", "remind": "Replace the letter, then follow the order of operations.", "eg": "x = 3: 4x − 1 = 12 − 1 = 11"},
  {"title": "Negative numbers", "remind": "Subtracting a negative adds.", "eg": "5 − 2 × (−2) = 5 + 4 = 9"},
  {"title": "Inequality symbols", "remind": "≥ and ≤ include the number itself.", "eg": "10 ≥ 10 is true; 10 > 10 is false"}],
 "explore": {"title": "the inequality tester",
  "intro": "A guided investigation, then free play. Drag the point to choose x. Both sides are worked out for you: is the inequality true? Test values until you find the boundary, then write the solution set.",
  "prompts": ["What happens to the two sides at the boundary?", "Is the boundary itself in the solution set? How do you know?", "Why does the set go the other way for 10 − x ≥ 6?", "Can the boundary be a decimal?"]},
 "keywords": [KW["substitute"], KW["satisfy"], KW["boundary"], KW["solution set"], KW["counterexample"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L1 Describing sets of numbers", "q": "How many integers satisfy −3 < x ≤ 2?", "a": "5"},
  {"tag": "LAST WEEK · Y8 U2 L6 Solving further linear equations", "q": "Solve 7 − 2x = x − 8.", "a": "x = 5"},
  {"tag": "LAST MONTH · Y8 U1 L2 Tracking calculations", "q": "A 7-column number grid starts at 1. Use a tracking calculation to find the number in row 4, column 2.", "a": "7 × 3 + 2 = 23"},
  {"tag": "LAST YEAR · Y7 U3 L6 Common multiples", "q": "What is the lowest common multiple of 6 and 8?", "a": "24"}],
 "cycles": [
  {"short": "Testing values", "title": "Testing values", "los": "Objective 1", "sectionAnim": "test",
   "concept": {"title": "Substitute, then compare",
    "points": ["To test a value, substitute it into each side, work both sides out, then ask: is the inequality true?",
               "x = 5 in 2x + 3 > 11: 2 × 5 + 3 = 13, and 13 > 11 is true, so x = 5 satisfies it. x = 4 gives 11 > 11, which is false.",
               "To show a statement is not always true, one value that makes it false is enough: a counterexample."],
    "key": "Substitute, work out both sides, then compare",
    "graph": TEST1,
    "notes": "Remember ≥ and ≤ include equal: 11 ≥ 11 is true, but 11 > 11 is false."},
   "pairs": [
    {"change": "one side to work out.",
     "method": {"title": "Test a value", "steps": [["Substitute the value.", "3 × 6 − 4"], ["Work it out.", "14"], ["Compare: is it true?", "14 > 12: yes"]]},
     "ido": {"q": "Does x = 6 satisfy 3x − 4 > 12?", "steps": ["3 × 6 − 4 = 14", "Is 14 > 12? Yes", "x = 6 satisfies it"]},
     "wedo": {"q": "Does x = −2 satisfy 5 − 2x ≤ 8?", "steps": ["5 − 2 × (−2) = 9", "Is 9 ≤ 8? No", "x = −2 does not satisfy it"]}},
    {"change": "letters on both sides.",
     "method": {"title": "Both sides", "steps": [["Work out the left side.", "2 × 4 + 5 = 13"], ["Work out the right side.", "3 × 4 + 2 = 14"], ["Compare.", "13 < 14: yes"]]},
     "ido": {"q": "Does x = 4 satisfy 2x + 5 < 3x + 2?", "steps": ["Left: 2 × 4 + 5 = 13", "Right: 3 × 4 + 2 = 14", "13 < 14: yes, it satisfies it"]},
     "wedo": {"q": "Does x = 3 satisfy 4x − 1 ≥ x + 9?", "steps": ["Left: 4 × 3 − 1 = 11", "Right: 3 + 9 = 12", "Is 11 ≥ 12? No"]}},
    {"change": "a counterexample.",
     "method": {"title": "Find a counterexample", "steps": [["Try a value that might break it: 0 or a negative.", "x = −1"], ["Substitute.", "2 × (−1) = −2"], ["Show it's false.", "−2 > −1 is false"]]},
     "ido": {"q": "Sam says 2x > x for every value of x. Find a counterexample.", "steps": ["Try x = −1", "2 × (−1) = −2", "−2 > −1 is false, so Sam is wrong"]},
     "wedo": {"q": "Kim says x + 5 > 5 for every value of x. Find a counterexample.", "steps": ["Try x = 0", "0 + 5 = 5", "5 > 5 is false, so Kim is wrong"]}}],
   "cloze": {"text": "To test a value, {substitute} it into the inequality. If the inequality is then true, the value {satisfies} it. One value that makes a statement false is a {counterexample}.",
             "extra": ["boundary", "solves", "integer"]},
   "mcqs": [
    {"q": "Which value of x satisfies 4x − 3 > 17?", "opts": ["6", "5", "4", "3"], "ans": "A",
     "why": ["✓ 4 × 6 − 3 = 21, and 21 > 17", "4 × 5 − 3 = 17, and 17 > 17 is false", "13 > 17 is false", "9 > 17 is false"], "notes": ""},
    {"q": "x = −3. Which inequality is true?", "opts": ["2x < −5", "x + 4 < 0", "−x < 2", "x + 9 < 6"], "ans": "A",
     "why": ["✓ −6 < −5", "1 < 0 is false", "3 < 2 is false", "6 < 6 is false"], "notes": ""}],
   "miscons": [
    {"who": "Zoe", "task": "Does x = 4 satisfy 3x − 2 ≥ 10?",
     "lines": ["3 × 4 − 2 = 10", "10 ≥ 10 is false", "No, x = 4 doesn't satisfy it"], "wrong": 1,
     "why": "≥ means greater than or equal to, so 10 ≥ 10 is true. Only 10 > 10 would be false.",
     "fix": ["3 × 4 − 2 = 10", "10 ≥ 10 is true", "Yes, x = 4 satisfies it"], "notes": "Read the symbol aloud: ‘10 is greater than or equal to 10’. True."}],
   "activity": {"title": "Testing values", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. What is 2x + 1 when x = 5?", "a": "11"},
       {"q": "Does x = 5 satisfy 2x + 1 > 9?", "a": "Yes"},
       {"q": "Does x = 3 satisfy 4x − 2 ≥ 10? (≥ includes equal.)", "a": "Yes"},
       {"q": "x = −2. Work out 3 − x.", "a": "5"},
       {"q": "Which is the smallest of 1, 2, 3 and 4 that satisfies x + 6 > 8?", "a": "3"}],
     "yellow": [
       {"q": "Does x = 7 satisfy 3x − 5 > 16?", "a": "No (16 > 16 is false)"},
       {"q": "Does x = −3 satisfy 2x + 9 ≤ 4?", "a": "Yes (3 ≤ 4)"},
       {"q": "x = 6. Work out both sides of 2x + 3 < 3x − 4. Is it true?", "a": "15 and 14: no"},
       {"q": "x = 4 and y = −1. Work out 3x + 2y. Does 3x + 2y ≥ 10 hold?", "a": "10: yes"},
       {"q": "Find the smallest integer x that satisfies 5x − 3 > 20.", "a": "5"}],
     "red": [
       {"q": "Sam says 3x > x for every value of x. Give an integer counterexample.", "a": "Any x ≤ 0, such as x = −1"},
       {"q": "Is there any value of x that satisfies both x + 3 > 10 and 2x < 12?", "a": "No: the first needs x > 7, the second x < 6"},
       {"q": "x is a whole number from 1 to 10. How many values satisfy 3x − 7 > 11?", "a": "4 (they are 7, 8, 9 and 10)"},
       {"q": "x = 3. Find the largest integer y so that 2x + y < 15.", "a": "8"},
       {"q": "Which values of x satisfy x + 4 > 7? Write them as an inequality.", "a": "x > 3"}]},
    "graph": {"tier": "green", **TBL_G1}},
   "hinge": {"q": "Which value does NOT satisfy 2x − 1 ≥ 7?", "opts": ["3", "4", "5", "10"], "ans": "A", "fs": "30",
    "why": ["✓ 2 × 3 − 1 = 5, and 5 ≥ 7 is false", "7 ≥ 7 is true", "9 ≥ 7 is true", "19 ≥ 7 is true"], "notes": ""}},
  {"short": "The solution set", "title": "Finding the solution set", "los": "Objective 2", "sectionAnim": "set",
   "concept": {"title": "From testing to the solution set",
    "points": ["Find the boundary: the value where both sides are equal. 2x + 3 = 11 when x = 4.",
               "Test one value on each side of the boundary. x = 5 gives 13 > 11, true. x = 3 gives 9 > 11, false.",
               "Write the solution set from the true side: x > 4. Use ≥ or ≤ if the boundary itself is true."],
    "key": "Find the boundary, test each side, write the set",
    "graph": inl(0, 8, gt(4), marks=[(3, "✗"), (5, "✓")]),
    "notes": "Testing both sides matters: in 10 − x > 6 the true side is below the boundary, so the set is x < 4."},
   "pairs": [
    {"change": "adding or subtracting.",
     "method": {"title": "Find the solution set", "steps": [["Find the boundary: both sides equal.", "x + 5 = 8: x = 3"], ["Test a value on one side.", "x = 4: 9 > 8, true"], ["Write the set.", "x > 3"]]},
     "ido": {"q": "Find the solution set of x + 5 > 8.", "steps": ["Boundary: x + 5 = 8 when x = 3", "Test x = 4: 9 > 8, true", "x > 3"], "graph": inl(0, 7, gt(3), marks=[(4, "✓")])},
     "wedo": {"q": "Find the solution set of x − 2 ≤ 4.", "steps": ["Boundary: x − 2 = 4 when x = 6", "Test x = 5: 3 ≤ 4, true", "x ≤ 6"]}},
    {"change": "multiplying as well.",
     "method": {"title": "Use the boundary", "steps": [["Find the boundary.", "3x − 1 = 11: x = 4"], ["Test one side.", "x = 5: 14 ≤ 11, false"], ["The set is the other side; ≤ keeps the boundary.", "x ≤ 4"]]},
     "ido": {"q": "Find the solution set of 3x − 1 ≤ 11.", "steps": ["Boundary: 3x − 1 = 11 when x = 4", "Test x = 5: 14 ≤ 11, false", "So the set is the other side: x ≤ 4"]},
     "wedo": {"q": "Find the solution set of 4x + 2 > 10.", "steps": ["Boundary: 4x + 2 = 10 when x = 2", "Test x = 3: 14 > 10, true", "x > 2"]}},
    {"change": "taking x away.",
     "method": {"title": "When the set goes down", "steps": [["Find the boundary.", "10 − x = 6: x = 4"], ["Test above and below.", "x = 5 false; x = 3 true"], ["Write the set from the true side.", "x < 4"]]},
     "ido": {"q": "Find the solution set of 10 − x > 6.", "steps": ["Boundary: 10 − x = 6 when x = 4", "x = 5: 5 > 6, false. x = 3: 7 > 6, true", "x < 4"], "graph": inl(0, 8, lt(4), marks=[(3, "✓"), (5, "✗")])},
     "wedo": {"q": "Find the solution set of 12 − 2x ≥ 4.", "steps": ["Boundary: 12 − 2x = 4 when x = 4", "x = 5: 2 ≥ 4, false. x = 3: 6 ≥ 4, true", "x ≤ 4"]}}],
   "cloze": {"text": "The {boundary} is where both sides are equal. Test a value on each side to see which side is {true}. All the values that work make the solution {set}.",
             "extra": ["equation", "integer", "square"]},
   "mcqs": [
    {"q": "What is the solution set of x + 7 ≥ 10?", "opts": ["x ≥ 3", "x > 3", "x ≥ 17", "x ≤ 3"], "ans": "A",
     "why": ["✓ boundary 3, and 3 + 7 ≥ 10 is true", "x = 3 works too: ≥ keeps it", "Added 7 instead of taking it away", "The wrong side: try x = 4"], "notes": ""},
    {"q": "What is the boundary of 5x − 4 < 21?", "opts": ["5", "3.4", "25", "4"], "ans": "A",
     "why": ["✓ 5 × 5 − 4 = 21", "Took 4 away instead of adding it", "Added 4 but didn't divide by 5", "4 is in the question: test it, 16 < 21"], "notes": ""}],
   "miscons": [
    {"who": "Ravi", "task": "Find the solution set of 9 − x > 5.",
     "lines": ["9 − x = 5, so x = 4", "> so the set goes up from 4", "x > 4"], "wrong": 1,
     "why": "Test a value: x = 5 gives 9 − 5 = 4, and 4 > 5 is false. Taking x away means a bigger x makes the left side smaller, so the true side is below 4.",
     "fix": ["Boundary: x = 4", "Test x = 3: 6 > 5, true", "x < 4"],
     "notes": "Ravi went by the symbol alone. Always test a value."}],
   "activity": {"title": "Finding the solution set", "mins": 7,
    "tiers": {"green": [
       {"q": "x + 2 > 5 has its boundary at 3. The number line shows x = 2 is false and x = 4 is true. Write the solution set.", "a": "x > 3"},
       {"q": "What is the boundary of x − 4 ≤ 1? (Where are both sides equal?)", "a": "5"},
       {"q": "Find the solution set of x + 6 ≥ 9.", "a": "x ≥ 3"},
       {"q": "Find the solution set of 2x < 14.", "a": "x < 7"},
       {"q": "How many positive integers satisfy 3x < 13?", "a": "4 (they are 1, 2, 3 and 4)"}],
     "yellow": [
       {"q": "Find the solution set of 4x − 3 > 13.", "a": "x > 4"},
       {"q": "Find the solution set of 5x + 2 ≤ 27.", "a": "x ≤ 5"},
       {"q": "Find the solution set of 15 − x ≥ 9.", "a": "x ≤ 6"},
       {"q": "Find the solution set of 3x + 4 < 1.", "a": "x < −1"},
       {"q": "How many integers satisfy 1 < 2x < 11?", "a": "5 (they are 1, 2, 3, 4 and 5)"}],
     "red": [
       {"q": "Find the solution set of 20 − 3x > 5.", "a": "x < 5"},
       {"q": "x is an integer. Find the largest x that satisfies 7x + 3 < 50.", "a": "6"},
       {"q": "The solution set of 2x + k > 15 is x > 4. Find k.", "a": "7"},
       {"q": "How many integers satisfy both 2x > 3 and x + 1 ≤ 5?", "a": "3 (they are 2, 3 and 4)"},
       {"q": "A taxi costs £3 plus £2 a mile. Ella has £15. What is the greatest number of whole miles she can travel?", "a": "6, because 3 + 2m ≤ 15"}]},
    "graph": {"tier": "green", **inl(0, 6, marks=[(2, "✗"), (4, "✓")])}},
   "problem": {"title": "The lift",
    "context": "A lift can carry at most 800 kg. A man weighing 90 kg gets in with n boxes. Each box weighs 35 kg.",
    "question": "(a) Which inequality says the lift is safe? (b) Is it safe with n = 21? (c) What is the greatest number of boxes he can take?",
    "think": ["Each box adds 35 kg to the man's 90 kg; ‘at most’ means ≤.", "Substitute n = 21 and compare with 800.", "Use the table to get close to the boundary, then test values near it."],
    "graph": tbl(["boxes (n)", "load (kg)"], [[10, 440], [15, 615], [25, 965]], widths=[6, 6]),
    "answer": ["(a) The load is 90 + 35n ≤ 800.", "(b) No: 90 + 35 × 21 = 825, and 825 ≤ 800 is false.", "(c) Test the values near the boundary: n = 20 gives 790 ≤ 800, but n = 21 gives 825. At most 20 boxes."],
    "notes": "The boundary is between 20 and 21 (35n = 710 at n ≈ 20.3), so the answer is the largest whole number on the true side."},
   "hinge": {"q": "Which is the solution set of 7 − x < 3?", "opts": ["x > 4", "x < 4", "x > 10", "x < −4"], "ans": "A", "fs": "30",
    "why": ["✓ boundary 4; x = 5 gives 2 < 3, true", "x = 3 gives 4 < 3, false: test it", "Added 3 instead of taking it away", "The sign of the 4 has gone wrong"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Does x = 4 satisfy 5x − 6 ≥ 14? Show your working.", "Yes: 5 × 4 − 6 = 14, and 14 ≥ 14 is true",
        ["5 × 4 − 6 = 14", "14 ≥ 14 is true", "Yes, it satisfies it"],
        tw("Does x = 3 satisfy 4x + 1 > 13? Show your working.", "No: 4 × 3 + 1 = 13, and 13 > 13 is false", ["4 × 3 + 1 = 13", "13 > 13 is false", "No"])),
   item("LO1", "x = −2. Does 3 − 4x < 10 hold? Show your working.", "No: 3 − 4 × (−2) = 11, and 11 < 10 is false",
        ["3 − 4 × (−2) = 3 + 8", "= 11", "11 < 10 is false: no"],
        tw("x = −1. Does 2 − 5x ≤ 7 hold? Show your working.", "Yes: 2 + 5 = 7, and 7 ≤ 7 is true", ["2 − 5 × (−1) = 7", "7 ≤ 7 is true", "Yes"])),
   item("LO2", "Find the solution set of x + 9 > 15.", "x > 6",
        ["Boundary: x + 9 = 15 when x = 6", "Test x = 7: 16 > 15, true", "x > 6"],
        tw("Find the solution set of x − 3 ≤ 8.", "x ≤ 11", ["Boundary: x = 11", "Test x = 10: 7 ≤ 8, true", "x ≤ 11"])),
   item("LO2", "Find the solution set of 3x ≤ 21.", "x ≤ 7",
        ["Boundary: 3x = 21 when x = 7", "Test x = 6: 18 ≤ 21, true", "x ≤ 7"],
        tw("Find the solution set of 5x > 30.", "x > 6", ["Boundary: x = 6", "Test x = 7: 35 > 30, true", "x > 6"])),
   item("LO2", "Use the table. List the positive integers that satisfy 2x + 1 < 10.", "1, 2, 3, 4",
        ["Boundary: 2x + 1 = 10 when x = 4.5", "Test x = 4: 9 < 10, true; x = 5: 11 < 10, false", "1, 2, 3, 4"],
        tw("Use the table. List the positive integers that satisfy 3x − 2 ≤ 10.", "1, 2, 3, 4", ["Boundary: x = 4", "4 works: 10 ≤ 10", "1, 2, 3, 4"],
           graph=tbl(["x", "3x − 2"], [[1, 1], [2, 4], [3, 7], [4, 10], [5, 13]], widths=[4, 7])),
        graph=tbl(["x", "2x + 1"], [[1, 3], [2, 5], [3, 7], [4, 9], [5, 11]], widths=[4, 7]))],
  "silver": [
   item("LO1", "x = 5 and y = −2. Does 2x − 3y > 15 hold? Show your working.", "Yes: 10 + 6 = 16, and 16 > 15",
        ["2 × 5 = 10, 3 × (−2) = −6", "10 − (−6) = 16", "16 > 15: yes"],
        tw("x = 3 and y = −4. Does 4x − y ≥ 17 hold?", "No: 12 + 4 = 16, and 16 ≥ 17 is false", ["4 × 3 = 12", "12 − (−4) = 16", "16 ≥ 17 is false"])),
   item("LO2", "Find the solution set of 6x − 5 ≥ 19.", "x ≥ 4",
        ["Boundary: 6x − 5 = 19 when x = 4", "Test x = 5: 25 ≥ 19, true", "x ≥ 4"],
        tw("Find the solution set of 4x + 7 < 31.", "x < 6", ["Boundary: x = 6", "Test x = 5: 27 < 31, true", "x < 6"])),
   item("LO2", "Find the solution set of 18 − 2x > 8.", "x < 5",
        ["Boundary: 18 − 2x = 8 when x = 5", "Test x = 6: 6 > 8, false; x = 4: 10 > 8, true", "x < 5"],
        tw("Find the solution set of 11 − 3x ≤ 2.", "x ≥ 3", ["Boundary: x = 3", "Test x = 4: −1 ≤ 2, true", "x ≥ 3"])),
   item("LO1", "Does x = 2.5 satisfy 4x − 3 < 7? Explain.", "No: 4 × 2.5 − 3 = 7, and 7 < 7 is false",
        ["4 × 2.5 = 10", "10 − 3 = 7", "7 < 7 is false: no"],
        tw("Does x = 1.5 satisfy 6x + 1 ≥ 10? Explain.", "Yes: 9 + 1 = 10, and 10 ≥ 10 is true", ["6 × 1.5 = 9", "9 + 1 = 10", "10 ≥ 10: yes"])),
   item("LO2", "How many integers satisfy 3 ≤ 2x + 1 < 13?", "5 (they are 1, 2, 3, 4 and 5)",
        ["Left boundary: 2x + 1 = 3 when x = 1 (included)", "Right boundary: 2x + 1 = 13 when x = 6 (not included)", "1, 2, 3, 4, 5: 5 integers"],
        tw("How many integers satisfy 1 < 3x − 2 ≤ 13?", "4 (they are 2, 3, 4 and 5)", ["3x − 2 = 1 when x = 1 (not included)", "3x − 2 = 13 when x = 5 (included)", "2, 3, 4, 5"]))],
  "gold": [
   item("LO1", "Mo says x + 3 > 3 for every value of x. Show he is wrong with a counterexample.", "x = 0: 0 + 3 = 3, and 3 > 3 is false (any x ≤ 0 works)",
        ["Try x = 0", "0 + 3 = 3", "3 > 3 is false, so Mo is wrong"],
        tw("Ana says 2x ≥ x for every value of x. Show she is wrong with a counterexample.", "x = −1: −2 ≥ −1 is false", ["Try x = −1", "2 × (−1) = −2", "−2 ≥ −1 is false"])),
   item("LO2", "The solution set of 3x − k ≥ 11 is x ≥ 5. Find k.", "k = 4",
        ["The boundary is x = 5", "So 3 × 5 − k = 11", "15 − k = 11, so k = 4"],
        tw("The solution set of 4x + k < 30 is x < 6. Find k.", "k = 6", ["Boundary x = 6", "24 + k = 30", "k = 6"])),
   item("LO2", "List the integers that satisfy both 3x + 1 > 7 and 2x − 3 ≤ 9.", "3, 4, 5, 6",
        ["3x + 1 > 7: x > 2", "2x − 3 ≤ 9: x ≤ 6", "3, 4, 5, 6"],
        tw("List the integers that satisfy both 2x − 1 > 3 and x + 4 < 10.", "3, 4, 5", ["x > 2", "x < 6", "3, 4, 5"])),
   item("LO2", "A plumber charges £40 to call out plus £25 an hour. Jo can spend at most £150. Write an inequality for h, the number of hours, and find the most whole hours Jo can pay for.", "40 + 25h ≤ 150: 4 hours",
        ["40 + 25h ≤ 150", "h = 4: 140 ≤ 150, true; h = 5: 165, false", "4 hours"],
        tw("An electrician charges £30 plus £15 an hour. Ben can spend at most £100. Find the most whole hours.", "30 + 15h ≤ 100: 4 hours", ["30 + 15h ≤ 100", "h = 4: 90; h = 5: 105", "4 hours"])),
   item("LO1", "x and y are integers with x + y = 10, and 2x − y > 8. Find one pair, and explain why x must be at least 7.", "For example x = 7, y = 3: 14 − 3 = 11 > 8. With x = 6, y = 4: 12 − 4 = 8, and 8 > 8 is false; smaller x is worse.",
        ["Try x = 7, y = 3: 2 × 7 − 3 = 11 > 8", "x = 6, y = 4: 12 − 4 = 8, not > 8", "Smaller x makes 2x − y smaller still, so x ≥ 7"],
        tw("x and y are integers with x + y = 12, and x − 2y > 3. Find one pair.", "For example x = 10, y = 2: 10 − 4 = 6 > 3", ["Try x = 10, y = 2", "10 − 4 = 6", "6 > 3, true"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Does x = 3 satisfy 4x − 5 ≥ 7? Show your working.", "a": "Yes: 4 × 3 − 5 = 7, and 7 ≥ 7 is true"},
           {"q": "Find the solution set of 2x + 5 < 17.", "a": "x < 6"}],
 "exitB": [{"q": "Does x = −2 satisfy 1 − 3x > 7? Show your working.", "a": "No: 1 + 6 = 7, and 7 > 7 is false"},
           {"q": "Find the solution set of 3x − 4 ≥ 11.", "a": "x ≥ 5"}],
 "plenary": {"q": "How do you know whether the boundary value belongs in the solution set?",
   "follow": "Next lesson: further inequalities, what happens to an inequality when you add, subtract, multiply or divide.",
   "graph": tbl(["inequality", "at the boundary", "solution set"], [["2x + 3 > 11", "11 > 11: false", "x > 4"], ["10 − x ≥ 6", "6 ≥ 6: true", "x ≤ 4"]], widths=[6, 7, 5]),
   "notes": "Substitute the boundary itself: if the inequality is true there (≥ or ≤), the boundary is in the set."},
}
save(Ld, "u3-l2")
