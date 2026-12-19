# Builds u2-l1.json: Year 8 Unit 2 Lesson 2, Equations and identities
# L.O.1 equations are true for one value, identities for every value (≡): tell them apart by testing values and by simplifying
# L.O.2 replace one side of an equation with an identical, simpler expression, then solve (any method, including trying values)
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


# every number used below, checked
for x in (1, 2, 5, 9): assert 2 * (x + 3) == 2 * x + 6 and 3 * (x + 2) == 3 * x + 6 and 5 * x + 2 * x == 7 * x
assert 2 * 4 + 3 == 11 and 4 * 4 + 1 == 2 * 4 + 9 and 4 * 1 + 1 == 5 and 2 * 1 + 9 == 11 and 4 * 3 + 3 * 3 == 21 and 4 * 5 + 4 * 5 == 40
assert 4 * 7 + 3 == 31 and 3 * 9 + 5 == 32 and 25 * 2 - 1 == 49 and 0.37 * 100 == 37 and 70 * 80 == 5600 and 5 + 19 * 3 == 62 and 4 * 7 + 9 == 37
assert 6 * 3 == 18 and 2 * (1 + 5) == 12 and 2 * 1 + 5 == 7 and 2 * 3 + 10 == 16
# cycle 1
assert 2 * 4 + 6 == 14 and 3 * 4 == 12 and 4 * (1 + 2) == 4 * 1 + 8 and 3 * 5 + 5 == 20 and 5 * 3 == 15 and 7 - 2 == 5 and 3 * 4 == 12
assert 1 + 5 == 6 and 2 * 1 + 1 == 3 and 4 + 5 == 2 * 4 + 1 and 4 * 2 == 8 and 4 * 3 == 12 and 3 * 7 == 21 and 6 * 4 + 3 == 4 * 4 + 11 and 5 * 2 == 10
assert 3 * 1 + 3 == 6 and 3 * 1 + 1 == 4 and 3 * 1.5 == 1.5 + 3 and 4 * 4 - 4 == 12 and 4 - 1 == 3 * 1
# cycle 2
assert 2 * 5 + 3 * 5 + 4 == 29 and 4 * 7 + 2 * 7 - 7 == 35 and 3 * (5 + 4) == 27 and 5 * (10 - 2) == 40 and 5 * 4 + 2 == 3 * 4 + 10 and 6 * 4 - 5 == 2 * 4 + 11
assert 5 * 2 + 2 == 12 and 3 * 2 + 10 == 16 and 6 * 3 - 5 == 13 and 2 * 3 + 11 == 17
assert 3 * 7 + 2 * 7 == 35 and 2 * (6 + 5) == 22 and 2 * 6 + 10 == 22 and 2 * 8.5 + 5 == 22
assert 4 * (5 + 3) == 32 and 4 * 7.25 + 3 == 32 and 3 * 5 + 6 == 21 and 4 * 4 + 3 * 4 == 28 and 2 * (4 + 6) == 20
assert 5 * 5 + 2 * 5 - 3 == 32 and 6 * (9 - 2) == 42 and 3 * (5 + 4) + 2 * 5 == 37 and 2 * 5 + 7 == 5 + 12 and 2 * (6 + 5) == 3 * 6 + 4
assert 4 * (5 + 1) + 3 * (5 + 2) == 45 and 3 * (4 + 7) == 33 and 7 * 6 - 4 == 3 * 6 + 20 and 20 + 21 + 22 == 63
for x in (1, 4, 10): assert 2 * (x + 3) + x == 3 * (x + 2)
assert 5 * 7 - 2 == 3 * (7 + 4) == 33 and 5 * 1 - 2 == 3 and 3 * (1 + 4) == 15 and 5 * 2 - 2 == 8 and 3 * (2 + 4) == 18
assert 3 * (6 + 2) == 24 and 24 / 3 == 8 and 24 - 2 == 22
# practice
assert 5 * (1 + 1) == 10 and 5 * (3 + 1) == 20 and 2 * 4 + 1 == 9 and 6 * 2 == 12 and 4 * 7 == 28 and 9 - 4 == 5 and 8 + 3 == 11
assert 4 * 5 + 3 == 23 and 3 * 6 + 4 * 6 == 42 and 2 * 7 + 6 * 7 == 56
assert 3 * (5 - 4) == 3 and 3 * 5 - 4 == 11 and 2 * (4 + 1) == 10 and 4 * 5 == 20 and 3 * 6 == 18 and 4 * (10 - 3) == 28 and 6 * (7 + 2) == 54
assert 5 * 7 + 3 - 2 * 7 == 24 and 7 * 7 - 5 - 3 * 7 == 23 and 3 * 6 + 8 == 6 + 20 and 3 * 5 + 8 == 23 and 5 + 20 == 25 and 5 * 5 - 1 == 2 * 5 + 14 and 5 * 4 - 1 == 19
for x in (1, 3, 8): assert 2 * (x + 3) + 4 == 2 * x + 10 and 3 * (x + 2) - x == 2 * x + 6 and 3 * (2 * x + 4) == 6 * (x + 2) and 3 * (2 * x - 5) == 6 * x - 15
assert 5 * 7 == 35 and 2 * (7 + 4) + 3 * (7 - 1) == 40 and 4 * (5 + 2) + 2 * (5 - 3) == 32 and 30 + 50 + 100 == 180 and 35 + 70 + 75 == 180
assert 3 * (5 + 5) == 3 * 5 + 15 and 4 * 7 + 2 * 7 - 5 == 37 and 4 * (6 - 2) == 4 * 6 - 8 and 3 * 5 + 5 * 5 - 6 == 34

def idtab(rows):
    return tbl(["x", "2(x + 3)", "2x + 6"], [[r, 2 * (r + 3), 2 * r + 6] for r in rows])

Ld = {
 "id": "U2-L2", "unit": "Year 8 · Forming and solving equations", "title": "Equations and identities",
 "objectives": [
  {"n": "1", "short": "Identities", "head": "Equations and identities",
   "text": "I can tell an equation, which is true for one value, from an identity, which is true for every value.",
   "pos": "Understand equations as true for single (or limited) values of unknowns and identities as true for any values of variables; be able to distinguish between equations and identities; be able to recognise and use the identity symbol (≡)", "cycle": "Part 1"},
  {"n": "2", "short": "Solving", "head": "Simplifying and solving equations",
   "text": "I can replace one side of an equation with a simpler identical expression, then solve it.",
   "pos": "Experience reasoning solutions to simple linear equations (any method); use equality and algebraic manipulation from Year 7", "cycle": "Part 2"}],
 "timing": TIMING("equations and identities", "simplifying and solving equations"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Expanding brackets (Year 7)", "remind": "The number outside multiplies every term inside.", "eg": "3(x + 4) = 3x + 12"},
  {"title": "Collecting like terms", "remind": "Add the x terms together and the numbers together.", "eg": "2x + 5x = 7x"},
  {"title": "Two-step equations", "remind": "Undo the + or − first, then the ×.", "eg": "3x + 2 = 17, so x = 5"}],
 "explore": {"title": "identity tester",
  "intro": "A guided investigation, then free play. Two expressions sit side by side. Slide x and watch both values. Are they always equal, equal once, or never equal?",
  "prompts": ["How many values of x do you need to test?", "Why are 3(x + 2) and 3x + 6 always equal?", "Can two expressions never be equal?", "How can you tell without testing at all?"]},
 "keywords": [KW["equation"], KW["identity"], KW["solution"], KW["unknown"], KW["coefficient"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L1 Expressions and equations", "q": "Solve 4x + 9 = 37.", "a": "x = 7"},
  {"tag": "LAST WEEK · Y8 U1 L6 Tracking calculations", "q": "A sequence starts at 5 and goes up by 3 each time. What is the 20th term?", "a": "62"},
  {"tag": "LAST MONTH · Y7 U17 L2 Tenths, hundredths and thousandths", "q": "Write 0.37 as a percentage.", "a": "37%"},
  {"tag": "LAST YEAR · Y7 U2 L6 Multiplication facts", "q": "7 × 8 = 56. Use this to work out 70 × 80.", "a": "5600"}],
 "cycles": [
  {"short": "Identities", "title": "Equations and identities", "los": "Objective 1", "sectionAnim": "ident",
   "concept": {"title": "One value, or every value?",
    "points": ["2x + 3 = 11 is an equation: it is only true when x = 4.",
               "2(x + 3) = 2x + 6 is true for every value of x: expand the bracket and both sides are the same. This is an identity.",
               "We write an identity with ≡: 2(x + 3) ≡ 2x + 6. Test a few values, or simplify both sides, to tell them apart."],
    "key": "Equation: some values. Identity: every value (≡)",
    "graph": idtab([1, 2, 5, 9]),
    "notes": "One value that works does not make an identity: 4x + 1 = 2x + 9 works when x = 4, but not when x = 1."},
   "pairs": [
    {"change": "testing values.",
     "method": {"title": "Testing a statement", "steps": [["Try one value of x on both sides.", "x = 1: 9 and 9"], ["Try a very different value.", "x = 5: 21 and 21"], ["Equal every time, and the sides simplify to the same thing: identity.", "3(x + 2) ≡ 3x + 6"]]},
     "ido": {"q": "Is 3(x + 2) = 3x + 6 an equation or an identity?", "steps": ["x = 1: 9 and 9", "x = 5: 21 and 21", "Identity: 3(x + 2) ≡ 3x + 6"], "graph": tbl(["x", "3(x + 2)", "3x + 6"], [[1, 9, 9], [5, 21, 21]])},
     "wedo": {"q": "Is 4x + 1 = 2x + 9 an equation or an identity?", "steps": ["x = 1: 5 and 11", "x = 4: 17 and 17", "Equation: only true when x = 4"]}},
    {"change": "simplifying.",
     "method": {"title": "Simplify to decide", "steps": [["Collect like terms on each side.", "5x + 2x = 7x"], ["Compare the two sides.", "7x and 7x"], ["The same: identity. Different: equation.", "5x + 2x ≡ 7x"]]},
     "ido": {"q": "Is 5x + 2x = 7x an equation or an identity?", "steps": ["5x + 2x = 7x", "7x and 7x", "Identity: 5x + 2x ≡ 7x"]},
     "wedo": {"q": "Is 4x + 3x = 21 an equation or an identity?", "steps": ["4x + 3x = 7x", "7x = 21", "Equation: x = 3"]}},
    {"change": "completing an identity.",
     "method": {"title": "Finding the missing number", "steps": [["Expand the side with the bracket.", "4 × x + 4 × 5"], ["Simplify it.", "4x + 20"], ["Match the two sides.", "□ = 20"]]},
     "ido": {"q": "Fill the box: 4(x + 5) ≡ 4x + □.", "steps": ["4 × x + 4 × 5", "4x + 20", "□ = 20"]},
     "wedo": {"q": "Fill the box: □(x − 3) ≡ 6x − 18.", "steps": ["□ × x = 6x", "□ = 6", "Check: 6 × 3 = 18 ✓"]}}],
   "cloze": {"text": "An {equation} is only true for certain values of the letter: its {solution}. An {identity} is true for every value, and is written with ≡.",
             "extra": ["expression", "variable", "coefficient"]},
   "mcqs": [
    {"q": "Which of these is true for every value of x?", "opts": ["x + x = 2x", "2x = 10", "x + 2 = 2x", "x × x = 2x"], "ans": "A",
     "why": ["✓ Two lots of x make 2x, whatever x is", "Only true when x = 5", "Only true when x = 2", "x × x is x²: only true when x = 0 or x = 2"], "notes": "Then ask: is 2(x + 4) = 2x + 8 true for every x? Expand to check."},
    {"q": "3(x − 2) ≡ 3x − □. What goes in the box?", "opts": ["6", "2", "5", "−6"], "ans": "A",
     "why": ["✓ 3 × 2 = 6", "Only multiplied the x by 3", "Added 3 and 2", "That would make 3x + 6"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Write 2(x + 5) without a bracket, so that it is identical.",
     "lines": ["2(x + 5) = 2 × x + 5", "2(x + 5) ≡ 2x + 5"], "wrong": 0,
     "why": "The 2 multiplies both terms in the bracket: 2 × x and 2 × 5.",
     "fix": ["2(x + 5) = 2 × x + 2 × 5", "2(x + 5) ≡ 2x + 10"],
     "graph": tbl(["x", "2(x + 5)", "2x + 5", "2x + 10"], [[1, 12, 7, 12], [3, 16, 11, 16]]), "notes": "Testing one value catches it: when x = 1, 12 is not 7."}],
   "activity": {"title": "Equations and identities", "mins": 7,
    "tiers": {"green": [
       {"q": "When x = 4, work out 2x + 6.", "a": "14"},
       {"q": "When x = 4, work out 2(x + 3).", "a": "14"},
       {"q": "Is 3x = 12 true when x = 4?", "a": "Yes"},
       {"q": "Is x + x + x = 3x an equation or an identity?", "a": "Identity"},
       {"q": "Is 5x = 15 an equation or an identity?", "a": "Equation"}],
     "yellow": [
       {"q": "Is 4(x + 2) = 4x + 8 an equation or an identity?", "a": "Identity"},
       {"q": "Is 3x + 5 = 20 an equation or an identity? If it is an equation, solve it.", "a": "Equation: x = 5"},
       {"q": "Complete the identity: 5(x + 3) ≡ 5x + □.", "a": "15"},
       {"q": "Complete the identity: 7x − 2x ≡ □x.", "a": "5"},
       {"q": "Complete the identity: □(x + 4) ≡ 3x + 12.", "a": "3"}],
     "red": [
       {"q": "Mo tests x + 5 = 2x + 1 with x = 4 and gets 9 both times. He says it is an identity. Test x = 1: what are the two sides? Is he right?", "a": "6 and 3: No, it is an equation"},
       {"q": "Complete the identity: 4(2x − 3) ≡ □x − □.", "a": "8x − 12"},
       {"q": "Find k: 3(x + k) ≡ 3x + 21.", "a": "7"},
       {"q": "Which value of x makes 6x + 3 = 4x + 11 true?", "a": "4 (both sides 27)"},
       {"q": "k(x + 2) ≡ 5x + c. Find k and c.", "a": "k = 5, c = 10"}]}},
   "hinge": {"q": "Which statement is an identity?", "opts": ["4x − x = 3x", "4x − x = 4", "4x − x = 12", "4 − x = 3x"], "ans": "A", "fs": "30",
    "why": ["✓ 4x − x simplifies to 3x, for every x", "Lost the x: an equation, true for one value", "An equation: only true when x = 4", "An equation: only true when x = 1"], "notes": "Follow up: is 3(x + 1) = 3x + 3 an identity? Expand to check."}},
  {"short": "Solving", "title": "Simplifying and solving equations", "los": "Objective 2", "sectionAnim": "simp",
   "concept": {"title": "Simplify, then solve",
    "points": ["In 2x + 3x + 4 = 29, the left side is identical to 5x + 4, because 2x + 3x ≡ 5x.",
               "Swapping a side for an identical expression never changes the solution: both always have the same value.",
               "So solve 5x + 4 = 29 instead: 5x = 25, x = 5."],
    "key": "Simplify each side, then solve",
    "graph": bar(5, 5, 4, 29),
    "notes": "Check in the original: 2 × 5 + 3 × 5 + 4 = 29 ✓"},
   "pairs": [
    {"change": "collecting like terms.",
     "method": {"title": "Collect, then solve", "steps": [["Collect the like terms.", "5x + 4 = 29"], ["Undo the + 4.", "5x = 25"], ["Undo the × 5.", "x = 5"]]},
     "ido": {"q": "Solve 2x + 3x + 4 = 29.", "steps": ["5x + 4 = 29", "5x = 25", "x = 5"], "graph": bar(5, 5, 4, 29)},
     "wedo": {"q": "Solve 4y + 2y − 7 = 35.", "steps": ["6y − 7 = 35", "6y = 42", "y = 7"]}},
    {"change": "expanding brackets.",
     "method": {"title": "Expand, then solve", "steps": [["Expand the bracket.", "3x + 12 = 27"], ["Undo the + 12.", "3x = 15"], ["Undo the × 3.", "x = 5"]]},
     "ido": {"q": "Solve 3(x + 4) = 27 by expanding first.", "steps": ["3x + 12 = 27", "3x = 15", "x = 5"]},
     "wedo": {"q": "Solve 5(w − 2) = 40 by expanding first.", "steps": ["5w − 10 = 40", "5w = 50", "w = 10"]}},
    {"change": "letters on both sides.",
     "method": {"title": "Trying values", "steps": [["Try a value: work out both sides.", "x = 2: 12 and 16"], ["Adjust and try again.", "x = 4: 22 and 22"], ["Both sides equal: that is the solution.", "x = 4"]]},
     "ido": {"q": "Solve 5x + 2 = 3x + 10.", "steps": ["x = 2: 12 and 16", "x = 4: 22 and 22", "x = 4"]},
     "wedo": {"q": "Solve 6n − 5 = 2n + 11.", "steps": ["n = 3: 13 and 17", "n = 4: 19 and 19", "n = 4"]}}],
   "cloze": {"text": "Replacing one side with an {identity} never changes the {solution}. Collect like terms or expand brackets, then solve the {equation}.",
             "extra": ["expression", "variable", "coefficient"]},
   "mcqs": [
    {"q": "Solve 3x + 2x = 35.", "opts": ["7", "5", "35", "175"], "ans": "A",
     "why": ["✓ 5x = 35, so x = 7", "Gave the number of x's, not x", "Forgot to divide by 5", "Multiplied by 5 instead of dividing"], "notes": ""},
    {"q": "Solve 2(x + 5) = 22.", "opts": ["6", "8.5", "11", "12"], "ans": "A",
     "why": ["✓ 2x + 10 = 22, so 2x = 12", "Expanded as 2x + 5", "Only halved 22", "Took 10 from 22 and stopped"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Solve 4(x + 3) = 32.",
     "lines": ["4x + 3 = 32", "4x = 29, so x = 7.25"], "wrong": 0,
     "why": "The 4 multiplies the 3 as well: 4(x + 3) ≡ 4x + 12.",
     "fix": ["4x + 12 = 32", "4x = 20, so x = 5"],
     "graph": tbl(["x", "4(x + 3)", "4x + 3"], [[5, 32, 23], [7.25, 41, 32]]), "notes": "Check in the original: 4 × (7.25 + 3) = 41, not 32."}],
   "activity": {"title": "Simplifying and solving equations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. It shows x + x + x + 6 = 21. Solve it.", "a": "5"},
       {"q": "Complete: 4x + 3x ≡ □x.", "a": "7"},
       {"q": "Solve 4x + 3x = 28. (First simplify the left side.)", "a": "4"},
       {"q": "Complete: 2(x + 6) ≡ 2x + □.", "a": "12"},
       {"q": "Solve 2(x + 6) = 20. (2(x + 6) ≡ 2x + 12.)", "a": "4"}],
     "yellow": [
       {"q": "Solve 5x + 2x − 3 = 32.", "a": "5"},
       {"q": "Solve 6(x − 2) = 42.", "a": "9"},
       {"q": "Solve 3(x + 4) + 2x = 37.", "a": "5"},
       {"q": "Solve 2x + 7 = x + 12.", "a": "5"},
       {"q": "I think of a number, add 5, then double it. I get the same as when I multiply my number by 3 and add 4. What is my number?", "a": "6"}],
     "red": [
       {"q": "Solve 4(x + 1) + 3(x + 2) = 45.", "a": "5"},
       {"q": "A rectangle is (x + 7) cm long and 3 cm wide. Its area is 33 cm². Find x.", "a": "4"},
       {"q": "Solve 7x − 4 = 3x + 20.", "a": "6"},
       {"q": "Three numbers in a row, n, n + 1 and n + 2, add up to 63. Find n.", "a": "20"},
       {"q": "Is 2(x + 3) + x = 3(x + 2) an equation or an identity?", "a": "Identity: both sides are 3x + 6"}]},
    "graph": {"tier": "green", **bar(3, 5, 6, 21)}},
   "problem": {"title": "Same answer",
    "context": "Ben and Zara think of the same number. Ben multiplies it by 5, then subtracts 2. Zara adds 4, then multiplies by 3. They get the same answer.",
    "question": "(a) If the number were 1, what would Ben and Zara each get? (b) What is their number? (c) What answer do they both get?",
    "think": ["Ben: 5n − 2. Zara: 3(n + 4), which is identical to 3n + 12.", "Try values of n, or solve 5n − 2 = 3n + 12.", "Substitute your n into either expression."],
    "graph": tbl(["n", "Ben: 5n − 2", "Zara: 3(n + 4)"], [[1, 3, 15], [2, 8, 18], [3, "?", "?"], ["…", "…", "…"]]),
    "answer": ["(a) Ben: 5 × 1 − 2 = 3. Zara: 3 × (1 + 4) = 15.", "(b) 5n − 2 = 3n + 12, so 2n = 14 and n = 7.", "(c) Both get 33."],
    "notes": "Ben's answers grow by 5 each time and Zara's by 3, so Ben catches up by 2 each step: from 12 behind, that takes 6 more steps."},
   "hinge": {"q": "Solve 3(x + 2) = 24.", "opts": ["6", "8", "22", "26"], "ans": "A", "fs": "30",
    "why": ["✓ 3x + 6 = 24, so 3x = 18", "Divided 24 by 3 and stopped", "Took 2 from 24", "Added 2 to 24"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Is 5(x + 1) = 5x + 5 an equation or an identity?", "Identity",
        ["x = 1: 10 and 10", "x = 3: 20 and 20", "Expanding gives 5x + 5: identity"],
        tw("Is 2x + 1 = 9 an equation or an identity?", "Equation (x = 4)", ["x = 1: 3 and 9", "Not equal for every x", "Equation: x = 4"])),
   item("LO1", "Complete the identity: 6(x + 2) ≡ 6x + □.", "12",
        ["6 × x = 6x", "6 × 2 = 12", "□ = 12"],
        tw("Complete the identity: 4(x + 7) ≡ 4x + □.", "28", ["4 × x = 4x", "4 × 7 = 28", "□ = 28"])),
   item("LO1", "Complete the identity: 9x − 4x ≡ □x.", "5",
        ["9 − 4 = 5", "5x", "□ = 5"],
        tw("Complete the identity: 8x + 3x ≡ □x.", "11", ["8 + 3 = 11", "11x", "□ = 11"])),
   item("LO2", "Use the bar model to solve x + x + x + x + 3 = 23.", "x = 5",
        ["4x + 3 = 23", "4x = 20", "x = 5"],
        tw("Solve x + x + 7 = 19.", "x = 6", ["2x + 7 = 19", "2x = 12", "x = 6"]), graph=bar(4, 5, 3, 23)),
   item("LO2", "Solve 3x + 4x = 42.", "x = 6",
        ["7x = 42", "x = 42 ÷ 7", "x = 6"],
        tw("Solve 2x + 6x = 56.", "x = 7", ["8x = 56", "x = 56 ÷ 8", "x = 7"]))],
  "silver": [
   item("LO1", "Is 3(x − 4) = 3x − 4 true for every value of x? Test x = 5.", "No: 3 and 11",
        ["3(5 − 4) = 3", "3 × 5 − 4 = 11", "Not equal, so not an identity"],
        tw("Is 2(x + 1) = 2x + 2 true for every value of x? Test x = 4.", "Yes: 10 and 10, and expanding gives 2x + 2", ["2(4 + 1) = 10", "2 × 4 + 2 = 10", "Expanding: 2x + 2, an identity"])),
   item("LO1", "Find k: k(x + 5) ≡ 4x + 20.", "k = 4",
        ["k × x = 4x", "k = 4", "Check: 4 × 5 = 20 ✓"],
        tw("Find k: 3(x + k) ≡ 3x + 18.", "k = 6", ["3 × k = 18", "k = 18 ÷ 3", "k = 6"])),
   item("LO2", "Solve 4(x − 3) = 28 by expanding first.", "x = 10",
        ["4x − 12 = 28", "4x = 40", "x = 10"],
        tw("Solve 6(x + 2) = 54 by expanding first.", "x = 7", ["6x + 12 = 54", "6x = 42", "x = 7"])),
   item("LO2", "Solve 5x + 3 − 2x = 24.", "x = 7",
        ["3x + 3 = 24", "3x = 21", "x = 7"],
        tw("Solve 7x − 5 − 3x = 23.", "x = 7", ["4x − 5 = 23", "4x = 28", "x = 7"])),
   item("LO2", "Solve 3x + 8 = x + 20.", "x = 6",
        ["x = 5: 23 and 25", "x = 6: 26 and 26", "x = 6"],
        tw("Solve 5x − 1 = 2x + 14.", "x = 5", ["x = 4: 19 and 22", "x = 5: 24 and 24", "x = 5"]))],
  "gold": [
   item("LO1", "Sam says 2(x + 3) + 4 ≡ 2x + 10. Is he right? Show how you know.", "Yes: 2x + 6 + 4 ≡ 2x + 10",
        ["2(x + 3) ≡ 2x + 6", "2x + 6 + 4 ≡ 2x + 10", "Yes, it is an identity"],
        tw("Ava says 3(x + 2) − x ≡ 2x + 2. Is she right?", "No: 3x + 6 − x ≡ 2x + 6", ["3(x + 2) ≡ 3x + 6", "3x + 6 − x ≡ 2x + 6", "No: it should be 2x + 6"])),
   item("LO1", "Find k and c: 5(x + c) ≡ kx + 35.", "k = 5, c = 7",
        ["5 × x = 5x, so k = 5", "5 × c = 35", "c = 7"],
        tw("Find k and c: k(2x − c) ≡ 6x − 15.", "k = 3, c = 5", ["k × 2x = 6x, so k = 3", "3 × c = 15", "c = 5"])),
   item("LO2", "Solve 2(x + 4) + 3(x − 1) = 40.", "x = 7",
        ["2x + 8 + 3x − 3 = 40", "5x + 5 = 40", "5x = 35, x = 7"],
        tw("Solve 4(x + 2) + 2(x − 3) = 32.", "x = 5", ["4x + 8 + 2x − 6 = 32", "6x + 2 = 32", "6x = 30, x = 5"])),
   item("LO2", "The angles in a triangle are x°, (x + 20)° and (2x + 40)°. Find x.", "x = 30",
        ["x + x + 20 + 2x + 40 = 180", "4x + 60 = 180", "4x = 120, x = 30"],
        tw("The angles in a triangle are x°, 2x° and (3x − 30)°. Find x.", "x = 35", ["6x − 30 = 180", "6x = 210", "x = 35"])),
   item("LO2", "Is 4(x + 1) = 2(2x + 3) an equation, an identity, or neither? Explain.", "Neither: 4x + 4 = 4x + 6 is never true",
        ["4(x + 1) ≡ 4x + 4", "2(2x + 3) ≡ 4x + 6", "4 is never 6: no value works"],
        tw("Is 3(2x + 4) = 6(x + 2) an equation, an identity, or neither?", "Identity: both sides are 6x + 12", ["3(2x + 4) ≡ 6x + 12", "6(x + 2) ≡ 6x + 12", "The same: identity"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Is 3(x + 5) = 3x + 15 an equation or an identity?", "a": "Identity"},
           {"q": "Solve 4x + 2x − 5 = 37.", "a": "x = 7"}],
 "exitB": [{"q": "Is 4(x − 2) = 4x − 8 an equation or an identity?", "a": "Identity"},
           {"q": "Solve 3x + 5x − 6 = 34.", "a": "x = 5"}],
 "plenary": {"q": "How can you tell an equation from an identity?",
   "follow": "Next lesson: perimeter equations.",
   "graph": idtab([1, 2, 5]),
   "notes": "Test a few very different values, or simplify both sides. An identity is true for every value and simplifies to the same expression on both sides; an equation is only true for its solution."},
}
save(Ld, "u2-l2")
