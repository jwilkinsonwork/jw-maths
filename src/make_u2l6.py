# Builds u2-l1.json: Year 8 Unit 2 Lesson 6, Solving further linear equations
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


# L.O.1 negative x terms: add the negative x term to both sides; negative solutions
# L.O.2 x divided by a number (fractional coefficients): multiply both sides; divisions on both sides
from fractions import Fraction as Fr

def ok(lhs, rhs, x):  # lhs/rhs are callables
    assert abs(lhs(x) - rhs(x)) < 1e-9, (lhs(x), rhs(x))

# checks
ok(lambda x: 6 * x + 2, lambda x: 2 * x + 22, 5); assert 4 * 3 == 12 and 0.125 * 80 == 10 and 12 * 12 == 144
for L, R, X in [(lambda x: 20 - 3 * x, lambda x: 2 * x + 5, 3), (lambda x: 26 - 2 * x, lambda x: 3 * x + 1, 5), (lambda x: 17 - 4 * x, lambda x: 5, 3), (lambda x: 31 - 6 * x, lambda x: 7, 4),
                (lambda x: 3 * x + 14, lambda x: x + 4, -5), (lambda x: 5 * x + 9, lambda x: 2 * x - 3, -4), (lambda x: 12 - 2 * x, lambda x: 4, 4), (lambda x: 2 * x + 11, lambda x: x + 3, -8),
                (lambda x: 18 - 3 * x, lambda x: 6, 4), (lambda x: 15 - 2 * x, lambda x: x + 6, 3), (lambda x: 10 - x, lambda x: 4, 6), (lambda x: 2 * x + 9, lambda x: 1, -4), (lambda x: 20 - 2 * x, lambda x: 3 * x, 4),
                (lambda x: 22 - 3 * x, lambda x: 2 * x + 7, 3), (lambda x: 40 - 5 * x, lambda x: 3 * x, 5), (lambda x: 7 - 2 * x, lambda x: 15, -4), (lambda x: 4 * x + 13, lambda x: x + 4, -3), (lambda x: 25 - 4 * x, lambda x: x, 5),
                (lambda x: 3 * (4 - x), lambda x: x, 3), (lambda x: 5 - 2 * x, lambda x: 3 - 4 * x, -1), (lambda x: 2 * (x - 7), lambda x: 5 * x + 1, -5), (lambda x: 9 - 0.5 * x, lambda x: 2 * x - 1, 4), (lambda x: 30 - x, lambda x: 4 * x, 6),
                (lambda x: 24 - 5 * x, lambda x: x, 4),
                (lambda x: x / 3 + 2, lambda x: 6, 12), (lambda x: x / 5 - 1, lambda x: 3, 20), (lambda x: (x + 4) / 2, lambda x: 7, 10), (lambda x: (x - 3) / 4, lambda x: 5, 23), (lambda x: x / 2 + 5, lambda x: x / 3 + 7, 12), (lambda x: x / 4 + 3, lambda x: x / 2 - 2, 20),
                (lambda x: x / 4 - 3, lambda x: 2, 20), (lambda x: (x - 2) / 3, lambda x: 4, 14), (lambda x: x / 2 + 3, lambda x: 8, 10),
                (lambda x: x / 3, lambda x: 5, 15), (lambda x: x / 4 + 1, lambda x: 6, 20), (lambda x: (x + 2) / 3, lambda x: 4, 10), (lambda x: x / 2 - 3, lambda x: 4, 14),
                (lambda x: x / 5 + 7, lambda x: 11, 20), (lambda x: (x - 6) / 4, lambda x: 3, 18), (lambda x: (2 * x + 1) / 3, lambda x: 5, 7), (lambda x: 12 - x / 2, lambda x: 7, 10), (lambda x: x / 3 + 4, lambda x: x / 2, 24),
                (lambda x: x / 2 + 1, lambda x: x / 3 + 3, 12), (lambda x: (x + 5) / 2, lambda x: (x + 11) / 3, 7), (lambda x: (3 * x - 4) / 5, lambda x: x - 4, 8), (lambda x: x / 3 + 8, lambda x: x / 2, 48), (lambda x: 2 * x / 3 - 1, lambda x: 7, 12),
                (lambda x: x / 2 + 6, lambda x: x / 3 + 10, 24), (lambda x: x / 3 - 2, lambda x: 5, 21),
                (lambda x: 14 - 2 * x, lambda x: x + 5, 3), (lambda x: 18 - 3 * x, lambda x: x + 2, 4), (lambda x: 20 - 3 * x, lambda x: 8, 4), (lambda x: 25 - 4 * x, lambda x: 9, 4), (lambda x: 3 * x + 10, lambda x: x + 2, -4), (lambda x: 4 * x + 7, lambda x: x + 1, -2),
                (lambda x: x / 4 + 2, lambda x: 7, 20), (lambda x: x / 3 + 5, lambda x: 9, 12), (lambda x: (x + 3) / 2, lambda x: 8, 13), (lambda x: (x - 1) / 5, lambda x: 3, 16),
                (lambda x: 3 * x + 2, lambda x: 26 - x, 6), (lambda x: 5 * x - 4, lambda x: 20 - x, 4), (lambda x: 6 - 5 * x, lambda x: 2 * x - 8, 2), (lambda x: 10 - 3 * x, lambda x: x - 6, 4),
                (lambda x: (2 * x - 3) / 5, lambda x: 3, 9), (lambda x: (3 * x + 2) / 4, lambda x: 5, 6), (lambda x: x / 2 + 4, lambda x: x / 3 + 6, 12), (lambda x: x / 4 + 5, lambda x: x / 2 + 1, 16), (lambda x: 3 * x / 4, lambda x: 9, 12), (lambda x: 2 * x / 5, lambda x: 6, 15),
                (lambda x: 4 * (3 - x), lambda x: 2 * (x - 6), 4), (lambda x: 3 * (5 - x), lambda x: x - 1, 4), (lambda x: 7 - 3 * x, lambda x: 2 - x, 2.5), (lambda x: 9 - 4 * x, lambda x: 3 - x, 2),
                (lambda x: (x + 1) / 3, lambda x: (x - 3) / 2, 11), (lambda x: (x + 2) / 4, lambda x: (x - 1) / 3, 10), (lambda x: x / 2, lambda x: x / 4 + 9, 36), (lambda x: x / 3, lambda x: x / 5 + 4, 30), (lambda x: x / 2 + 3, lambda x: 7, 8), (lambda x: (x + 6) / 3, lambda x: 5, 9),
                (lambda x: 21 - 4 * x, lambda x: 3 * x, 3), (lambda x: x / 3 + 4, lambda x: 9, 15), (lambda x: 16 - 3 * x, lambda x: x, 4), (lambda x: (x + 5) / 2, lambda x: 9, 13)]:
    ok(L, R, X)
assert 12 / 2 + 6 == 12 and 12 / 3 + 10 == 14 and 18 / 2 + 6 == 15 and 18 / 3 + 10 == 16 and 24 / 2 + 6 == 24 / 3 + 10 == 18

def steps_tbl(rows):
    return tbl(["step", "equation"], rows)

Ld = {
 "id": "U2-L6", "unit": "Year 8 · Forming and solving equations", "title": "Solving further linear equations",
 "objectives": [
  {"n": "1", "short": "Negatives", "head": "Negative x terms",
   "text": "I can solve equations with a negative x term by adding x's to both sides, and I accept negative solutions.",
   "pos": "Be able to form and solve linear equations involving unknowns on both sides with negative coefficients; experience manipulating equations", "cycle": "Part 1"},
  {"n": "2", "short": "Divisions", "head": "Equations with divisions",
   "text": "I can solve equations where x is divided by a number by multiplying both sides, including divisions on both sides.",
   "pos": "Be able to form and solve linear equations with fractional coefficients; understand equating algebraic expressions", "cycle": "Part 2"}],
 "timing": TIMING("negative x terms", "equations with divisions"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "x on both sides", "remind": "Take the smaller x term from both sides.", "eg": "5x + 3 = 2x + 15 → 3x + 3 = 15"},
  {"title": "Inverse operations", "remind": "+ undoes −, and × undoes ÷.", "eg": "x ÷ 3 = 4, so x = 12"},
  {"title": "Negative numbers", "remind": "Dividing a negative by a positive gives a negative.", "eg": "−10 ÷ 2 = −5"}],
 "explore": {"title": "the crossing point",
  "intro": "A guided investigation, then free play. Each side of the equation is drawn as a line. Where the lines cross is the solution. Do the same to both sides and watch the lines change, while the crossing point stays where it is.",
  "prompts": ["Why does the crossing point never move?", "What does adding 3x to both sides do to the lines?", "What does multiplying both sides by 6 do?", "What do the lines look like when the equation is solved?"]},
 "keywords": [KW["equation"], KW["inverse operation"], KW["coefficient"], KW["solution"], KW["balance"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L5 Equating linear expressions", "q": "Solve 6x + 2 = 2x + 22.", "a": "x = 5"},
  {"tag": "LAST WEEK · Y8 U2 L2 Equations and identities", "q": "Complete the identity: 4(x − 3) ≡ 4x − □.", "a": "12"},
  {"tag": "LAST MONTH · Y7 U17 L6 Percentage of an amount", "q": "Find 12.5% of 80.", "a": "10"},
  {"tag": "LAST YEAR · Y7 U3 L2 Squares", "q": "What is the 12th square number?", "a": "144"}],
 "cycles": [
  {"short": "Negatives", "title": "Negative x terms", "los": "Objective 1", "sectionAnim": "neg",
   "concept": {"title": "Add to clear a negative",
    "points": ["In 20 − 3x = 2x + 5, the left side has − 3x. Add 3x to both sides: 20 = 5x + 5.",
               "Now x is on one side only, with a positive coefficient: 15 = 5x, so x = 3.",
               "A negative x term is undone by adding, just as − 5 is undone by + 5. Solutions can be negative too: always check in the original equation."],
    "key": "Add the negative x term to both sides",
    "graph": steps_tbl([["start", "20 − 3x = 2x + 5"], ["+ 3x both", "20 = 5x + 5"], ["− 5 both", "15 = 5x"], ["÷ 5", "x = 3"]]),
    "notes": "Check: 20 − 9 = 11 and 6 + 5 = 11 ✓"},
   "pairs": [
    {"change": "a negative x term on one side.",
     "method": {"title": "Negative x term", "steps": [["Add the negative x term to both sides.", "20 = 5x + 5"], ["Undo the + or −.", "15 = 5x"], ["Divide.", "x = 3"]]},
     "ido": {"q": "Solve 20 − 3x = 2x + 5.", "steps": ["Add 3x to both sides: 20 = 5x + 5", "15 = 5x", "x = 3"]},
     "wedo": {"q": "Solve 26 − 2y = 3y + 1.", "steps": ["Add 2y to both sides: 26 = 5y + 1", "25 = 5y", "y = 5"]}},
    {"change": "x on one side only.",
     "method": {"title": "Subtracting x", "steps": [["Add the x term to both sides.", "17 = 5 + 4x"], ["Take away the number.", "12 = 4x"], ["Divide.", "x = 3"]]},
     "ido": {"q": "Solve 17 − 4x = 5.", "steps": ["Add 4x to both sides: 17 = 5 + 4x", "12 = 4x", "x = 3"]},
     "wedo": {"q": "Solve 31 − 6w = 7.", "steps": ["Add 6w to both sides: 31 = 7 + 6w", "24 = 6w", "w = 4"]}},
    {"change": "a negative solution.",
     "method": {"title": "Negative solutions", "steps": [["Remove the smaller x term.", "2x + 14 = 4"], ["Take 14 from both sides.", "2x = −10"], ["Divide: a negative answer is fine.", "x = −5"]]},
     "ido": {"q": "Solve 3x + 14 = x + 4.", "steps": ["Take x from both sides: 2x + 14 = 4", "2x = −10", "x = −5"], "graph": tbl(["x", "3x + 14", "x + 4"], [[0, 14, 4], [-3, 5, 1], [-5, -1, -1]], hl=[2])},
     "wedo": {"q": "Solve 5n + 9 = 2n − 3.", "steps": ["Take 2n from both sides: 3n + 9 = −3", "3n = −12", "n = −4"]}}],
   "cloze": {"text": "To clear a negative x term, {add} it to both sides. The answer to an equation can be {negative}, so always check the {solution} in the original equation.",
             "extra": ["subtract", "identity", "perimeter"]},
   "mcqs": [
    {"q": "Solve 12 − 2x = 4.", "opts": ["4", "−4", "8", "16"], "ans": "A",
     "why": ["✓ 12 = 4 + 2x, so 2x = 8", "Sign slip: −2x = −8 means x = 4", "Stopped at 2x = 8", "Added 12 and 4"], "notes": ""},
    {"q": "Solve 2x + 11 = x + 3.", "opts": ["−8", "8", "14", "−14"], "ans": "A",
     "why": ["✓ x + 11 = 3, so x = −8", "Lost the negative sign", "Added 3 and 11", "Added 11 and gave a negative"], "notes": ""}],
   "miscons": [
    {"who": "Dan", "task": "Solve 18 − 3x = 6.",
     "lines": ["−3x = 12", "x = −4"], "wrong": 0,
     "why": "Taking 18 from both sides gives 6 − 18 = −12, not 12.",
     "fix": ["−3x = −12", "x = 4"],
     "graph": tbl(["x", "18 − 3x"], [[4, 6], [-4, 30]], hl=[0]), "notes": "Safer: add 3x to both sides first. 18 = 6 + 3x, so 12 = 3x and x = 4. Check: 18 − 12 = 6 ✓"}],
   "activity": {"title": "Negative x terms", "mins": 7,
    "tiers": {"green": [
       {"q": "Add 2x to both sides of 15 − 2x = x + 6. You get 15 = □x + 6.", "a": "3"},
       {"q": "Solve 15 = 3x + 6.", "a": "3"},
       {"q": "Solve 10 − x = 4.", "a": "6"},
       {"q": "Solve 2x + 9 = 1.", "a": "−4"},
       {"q": "Solve 20 − 2x = 3x.", "a": "4"}],
     "yellow": [
       {"q": "Solve 22 − 3x = 2x + 7.", "a": "3"},
       {"q": "Solve 40 − 5x = 3x.", "a": "5"},
       {"q": "Solve 7 − 2x = 15.", "a": "−4"},
       {"q": "Solve 4x + 13 = x + 4.", "a": "−3"},
       {"q": "Solve 25 − 4x = x.", "a": "5"}],
     "red": [
       {"q": "Solve 3(4 − x) = x.", "a": "3"},
       {"q": "Solve 5 − 2x = 3 − 4x.", "a": "−1"},
       {"q": "Solve 2(x − 7) = 5x + 1.", "a": "−5"},
       {"q": "Solve 9 − 0.5x = 2x − 1.", "a": "4"},
       {"q": "Amy thinks of a number. She takes it away from 30 and gets 4 times her number. What is her number?", "a": "6"}]}},
   "hinge": {"q": "Solve 24 − 5x = x.", "opts": ["4", "−4", "6", "19"], "ans": "A", "fs": "30",
    "why": ["✓ Add 5x: 24 = 6x", "Sign slip", "Divided 24 by 4", "Took 5 from 24"], "notes": ""}},
  {"short": "Divisions", "title": "Equations with divisions", "los": "Objective 2", "sectionAnim": "div",
   "concept": {"title": "Multiply to clear a division",
    "points": ["In x ÷ 3 + 2 = 6, x is divided by 3: that is a third of x. Undo the + 2 first: x ÷ 3 = 4.",
               "Undo the ÷ 3 by multiplying both sides by 3: x = 12.",
               "With divisions on both sides, multiply every term by a number all the divisors go into. Then solve as usual."],
    "key": "Undo ÷ by multiplying both sides",
    "graph": bmod([("x", [(12, "x", A1)]), ("x ÷ 3", [(4, "4", A4), (8, "", "none")])], brace=None),
    "notes": "Check: 12 ÷ 3 + 2 = 6 ✓"},
   "pairs": [
    {"change": "a division.",
     "method": {"title": "Undoing a division", "steps": [["Undo the + or − first.", "x ÷ 3 = 4"], ["Multiply both sides by the divisor.", "x = 4 × 3"], ["Simplify.", "x = 12"]]},
     "ido": {"q": "Solve x ÷ 3 + 2 = 6.", "steps": ["x ÷ 3 = 4", "Multiply both sides by 3", "x = 12"]},
     "wedo": {"q": "Solve y ÷ 5 − 1 = 3.", "steps": ["y ÷ 5 = 4", "Multiply both sides by 5", "y = 20"]}},
    {"change": "a bracket divided.",
     "method": {"title": "A divided bracket", "steps": [["Multiply both sides by the divisor.", "x + 4 = 14"], ["Undo the + or −.", "x = 14 − 4"], ["Simplify.", "x = 10"]]},
     "ido": {"q": "Solve (x + 4) ÷ 2 = 7.", "steps": ["Multiply both sides by 2: x + 4 = 14", "Take 4 from both sides", "x = 10"]},
     "wedo": {"q": "Solve (n − 3) ÷ 4 = 5.", "steps": ["Multiply both sides by 4: n − 3 = 20", "Add 3 to both sides", "n = 23"]}},
    {"change": "divisions on both sides.",
     "method": {"title": "Clearing every division", "steps": [["Multiply every term by a number all the divisors go into.", "3x + 30 = 2x + 42"], ["Remove the smaller x term.", "x + 30 = 42"], ["Solve.", "x = 12"]]},
     "ido": {"q": "Solve x ÷ 2 + 5 = x ÷ 3 + 7.", "steps": ["Multiply every term by 6: 3x + 30 = 2x + 42", "Take 2x from both sides: x + 30 = 42", "x = 12"]},
     "wedo": {"q": "Solve x ÷ 4 + 3 = x ÷ 2 − 2.", "steps": ["Multiply every term by 4: x + 12 = 2x − 8", "Take x from both sides: 12 = x − 8", "x = 20"]}}],
   "cloze": {"text": "To undo a division, {multiply} both sides by the divisor. With divisions on both sides, multiply {every} term by a number all the divisors go into, then {solve} as usual.",
             "extra": ["divide", "subtract", "identity"]},
   "mcqs": [
    {"q": "Solve x ÷ 4 − 3 = 2.", "opts": ["20", "−4", "5", "8"], "ans": "A",
     "why": ["✓ x ÷ 4 = 5, so x = 20", "Took 3 away instead of adding", "Stopped at x ÷ 4 = 5", "Only multiplied the 2 by 4"], "notes": ""},
    {"q": "Solve (x − 2) ÷ 3 = 4.", "opts": ["14", "10", "12", "6"], "ans": "A",
     "why": ["✓ x − 2 = 12, so x = 14", "Took 2 away instead of adding", "Stopped at x − 2 = 12", "Ignored the ÷ 3"], "notes": ""}],
   "miscons": [
    {"who": "Eva", "task": "Solve x ÷ 2 + 3 = 8.",
     "lines": ["x + 3 = 16", "x = 13"], "wrong": 0,
     "why": "Eva multiplied x ÷ 2 by 2 but not the 3. Multiply every term, or undo the + 3 first.",
     "fix": ["x ÷ 2 = 5", "x = 10"],
     "graph": tbl(["x", "x ÷ 2 + 3"], [[10, 8], [13, 9.5]], hl=[0]), "notes": "Check: 10 ÷ 2 + 3 = 8 ✓, but 13 ÷ 2 + 3 = 9.5"}],
   "activity": {"title": "Equations with divisions", "mins": 7,
    "tiers": {"green": [
       {"q": "Solve x ÷ 3 = 5.", "a": "15"},
       {"q": "Solve x ÷ 4 + 1 = 6.", "a": "20"},
       {"q": "Solve (x + 2) ÷ 3 = 4.", "a": "10"},
       {"q": "Solve x ÷ 2 − 3 = 4.", "a": "14"},
       {"q": "Multiply every term of x ÷ 2 + 1 = 5 by 2. You get x + □ = 10.", "a": "2"}],
     "yellow": [
       {"q": "Solve x ÷ 5 + 7 = 11.", "a": "20"},
       {"q": "Solve (x − 6) ÷ 4 = 3.", "a": "18"},
       {"q": "Solve (2x + 1) ÷ 3 = 5.", "a": "7"},
       {"q": "Solve 12 − x ÷ 2 = 7.", "a": "10"},
       {"q": "Solve x ÷ 3 + 4 = x ÷ 2.", "a": "24"}],
     "red": [
       {"q": "Solve x ÷ 2 + 1 = x ÷ 3 + 3.", "a": "12"},
       {"q": "Solve (x + 5) ÷ 2 = (x + 11) ÷ 3.", "a": "7"},
       {"q": "Solve (3x − 4) ÷ 5 = x − 4.", "a": "8"},
       {"q": "A third of a number, plus 8, equals half of the number. Find the number.", "a": "48"},
       {"q": "Solve 2x ÷ 3 − 1 = 7.", "a": "12"}]}},
   "problem": {"title": "Same spend",
    "context": "Mo and Lin each start with the same amount of money, £x. Mo spends half of his money, then £6 more. Lin spends a third of her money, then £10 more. They spend exactly the same amount.",
    "question": "(a) The equation is x ÷ 2 + 6 = x ÷ 3 + 10. Multiply every term by 6: 3x + 36 = 2x + □. What goes in the box? (b) Find x. (c) How much does each of them spend?",
    "think": ["6 × 10 = 60.", "Take 2x from both sides, then take 36.", "Substitute x into either side."],
    "graph": tbl(["start (£x)", "Mo spends", "Lin spends"], [[12, 12, 14], [18, 15, 16], [24, "?", "?"]]),
    "answer": ["(a) 60.", "(b) 3x + 36 = 2x + 60, so x = 24: they each started with £24.", "(c) Mo: 12 + 6 = £18. Lin: 8 + 10 = £18 ✓"],
    "notes": "The table shows the gap closing by £1 each time the start goes up by £6."},
   "hinge": {"q": "Solve x ÷ 3 − 2 = 5.", "opts": ["21", "9", "1", "7"], "ans": "A", "fs": "30",
    "why": ["✓ x ÷ 3 = 7, so x = 21", "Took 2 away instead of adding: x ÷ 3 = 3", "Divided by 3 instead of multiplying", "Stopped at x ÷ 3 = 7"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Solve 14 − 2x = x + 5.", "x = 3",
        ["Add 2x to both sides: 14 = 3x + 5", "9 = 3x", "x = 3"],
        tw("Solve 18 − 3x = x + 2.", "x = 4", ["18 = 4x + 2", "16 = 4x", "x = 4"])),
   item("LO1", "Solve 20 − 3x = 8.", "x = 4",
        ["Add 3x to both sides: 20 = 8 + 3x", "12 = 3x", "x = 4"],
        tw("Solve 25 − 4x = 9.", "x = 4", ["25 = 9 + 4x", "16 = 4x", "x = 4"])),
   item("LO1", "Use the table to solve 3x + 10 = x + 2. Then check by balancing.", "x = −4",
        ["Take x from both sides: 2x + 10 = 2", "2x = −8", "x = −4"],
        tw("Solve 4x + 7 = x + 1.", "x = −2", ["3x + 7 = 1", "3x = −6", "x = −2"]), graph=tbl(["x", "3x + 10", "x + 2"], [[0, 10, 2], [-2, 4, 0], [-4, -2, -2]], hl=[2])),
   item("LO2", "Solve x ÷ 4 + 2 = 7.", "x = 20",
        ["x ÷ 4 = 5", "Multiply both sides by 4", "x = 20"],
        tw("Solve x ÷ 3 + 5 = 9.", "x = 12", ["x ÷ 3 = 4", "× 3", "x = 12"])),
   item("LO2", "Solve (x + 3) ÷ 2 = 8.", "x = 13",
        ["Multiply both sides by 2: x + 3 = 16", "Take 3 from both sides", "x = 13"],
        tw("Solve (x − 1) ÷ 5 = 3.", "x = 16", ["x − 1 = 15", "Add 1", "x = 16"]))],
  "silver": [
   item("LO1", "Solve 3x + 2 = 26 − x.", "x = 6",
        ["Add x to both sides: 4x + 2 = 26", "4x = 24", "x = 6"],
        tw("Solve 5x − 4 = 20 − x.", "x = 4", ["6x − 4 = 20", "6x = 24", "x = 4"])),
   item("LO1", "Solve 6 − 5x = 2x − 8.", "x = 2",
        ["Add 5x to both sides: 6 = 7x − 8", "14 = 7x", "x = 2"],
        tw("Solve 10 − 3x = x − 6.", "x = 4", ["10 = 4x − 6", "16 = 4x", "x = 4"])),
   item("LO2", "Solve (2x − 3) ÷ 5 = 3.", "x = 9",
        ["2x − 3 = 15", "2x = 18", "x = 9"],
        tw("Solve (3x + 2) ÷ 4 = 5.", "x = 6", ["3x + 2 = 20", "3x = 18", "x = 6"])),
   item("LO2", "Solve x ÷ 2 + 4 = x ÷ 3 + 6.", "x = 12",
        ["Multiply every term by 6: 3x + 24 = 2x + 36", "x + 24 = 36", "x = 12"],
        tw("Solve x ÷ 4 + 5 = x ÷ 2 + 1.", "x = 16", ["× 4: x + 20 = 2x + 4", "16 = x", "x = 16"])),
   item("LO2", "Solve 3x ÷ 4 = 9.", "x = 12",
        ["Multiply both sides by 4: 3x = 36", "Divide by 3", "x = 12"],
        tw("Solve 2x ÷ 5 = 6.", "x = 15", ["2x = 30", "÷ 2", "x = 15"]))],
  "gold": [
   item("LO1", "Solve 4(3 − x) = 2(x − 6).", "x = 4",
        ["12 − 4x = 2x − 12", "Add 4x: 12 = 6x − 12", "24 = 6x, x = 4"],
        tw("Solve 3(5 − x) = x − 1.", "x = 4", ["15 − 3x = x − 1", "15 = 4x − 1", "16 = 4x, x = 4"])),
   item("LO1", "Solve 7 − 3x = 2 − x.", "x = 2.5",
        ["Add 3x to both sides: 7 = 2 + 2x", "5 = 2x", "x = 2.5"],
        tw("Solve 9 − 4x = 3 − x.", "x = 2", ["9 = 3 + 3x", "6 = 3x", "x = 2"])),
   item("LO2", "Solve (x + 1) ÷ 3 = (x − 3) ÷ 2.", "x = 11",
        ["Multiply both sides by 6: 2(x + 1) = 3(x − 3)", "2x + 2 = 3x − 9", "11 = x"],
        tw("Solve (x + 2) ÷ 4 = (x − 1) ÷ 3.", "x = 10", ["3(x + 2) = 4(x − 1)", "3x + 6 = 4x − 4", "x = 10"])),
   item("LO2", "Half of a number is 9 more than a quarter of it. Find the number.", "36",
        ["x ÷ 2 = x ÷ 4 + 9", "× 4: 2x = x + 36", "x = 36"],
        tw("A third of a number is 4 more than a fifth of it. Find the number.", "30", ["x ÷ 3 = x ÷ 5 + 4", "× 15: 5x = 3x + 60", "x = 30"])),
   item("LO2", "Kim solves x ÷ 2 + 3 = 7 like this: x + 3 = 7, so x = 4. Explain her mistake, then solve it correctly.", "She ignored the ÷ 2. x ÷ 2 = 4, so x = 8",
        ["x ÷ 2 + 3 = 7", "x ÷ 2 = 4", "x = 8"],
        tw("Lou solves (x + 6) ÷ 3 = 5 like this: x + 2 = 5, so x = 3. Is he right?", "No: only the 6 was divided. x + 6 = 15, so x = 9", ["Multiply both sides by 3: x + 6 = 15", "x = 9", "Lou's answer gives 3, not 5"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Solve 21 − 4x = 3x.", "a": "x = 3"},
           {"q": "Solve x ÷ 3 + 4 = 9.", "a": "x = 15"}],
 "exitB": [{"q": "Solve 16 − 3x = x.", "a": "x = 4"},
           {"q": "Solve (x + 5) ÷ 2 = 9.", "a": "x = 13"}],
 "plenary": {"q": "When do you add x's to both sides, and when do you multiply both sides?",
   "follow": "Next lesson: solving geometric problems.",
   "graph": tbl(["you see", "do this to both sides"], [["− 3x", "+ 3x"], ["÷ 3", "× 3"], ["÷ 2 and ÷ 3", "× 6"]]),
   "notes": "Add to clear a negative x term. Multiply to clear a division. Either way, do it to both sides, so the equation stays balanced."},
}
save(Ld, "u2-l6")
