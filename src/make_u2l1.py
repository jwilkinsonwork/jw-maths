# Builds u2-l1.json: Year 8 Unit 2 Lesson 1, Expressions and equations
# L.O.1 expressions have no fixed value: evaluate them by substitution (one or two variables, brackets, division, negatives)
# L.O.2 an equation sets an expression equal to a fixed value: form simple linear equations and reason out their solutions (any method)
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
x = 4; assert 3 * x + 2 == 14 and x + 9 == 13 and 3 * x == 12 and 3 * x + 5 == 17
assert 4 * 6 + 7 == 31 and 5 * 8 - 9 == 31 and 2 * (7 + 9) == 32 and 5 * (11 - 3) == 40 and 6 * 4 - 2 * 5 == 14 and 3 * 7 + 4 * -2 == 13
assert 5 * 4 - 3 == 17 and 2 * (5 + 3) == 16 and 6 - 2 * 4 == -2 and 4 * 6 == 24 and 24 + 7 == 31
assert 2 * 6 - 7 == 5 and 3 + 5 + 10 == 18 and 7 * 5 - 12 == 23 and 4 * (6 + 3) == 36 and (7 + 18) / 5 == 5 and 5 * 6 - 2 * 4 == 22 and 3 * -4 + 20 == 8
assert 5 * 7 - 8 == 27 and 3 * 7 + 4 == 25 and 3 + 2 * 8 == 19 and 2 * (9 + 6.5) == 31 and 3 ** 2 + 4 * -2 == 1 and 5 + 10 == 3 * 5
assert 3 * 5 + 4 == 19 and 23 - 9 == 14 and 30 + 14 == 44 and 3 * 5 + 2 == 17 and 5 * 7 - 4 == 31 and 6 * 7 + 5 == 47 and 4 * (12 - 3) == 36
assert 2 * 6 + 7 == 19 and 4 * 7 - 3 == 25 and 7 + 4 * 7 == 35
assert 12 + 8 == 20 and 6 * 7 == 42 and 2 * 7 + 1 == 15 and 5 * 7 + 6 == 41 and 3 * 10 - 8 == 22 and 2 * (9 + 4) == 26 and 24 / 4 + 3 == 9 and 7 * 7 - 9 == 40
assert 4 * 6 - 5 == 2 * 6 + 7 == 19 and 3 * (10 + 3) == 39 and 2 * 8 + 3 == 19 and 3 * 7 + 5 == 26 and 2 + 5 == 5 + 2 and 10 + 5 == 5 + 10
assert 12 + 2 * 3 == 18 and 4 * 3 == 12 and 12 + 2 * 6 == 4 * 6 and 12 + 2 * 10 == 32 and 4 * 10 == 40
assert 6 * 9 + 5 == 59 and 8 * 7 - 6 == 50 and 3 * (5 + 4) == 27 and 4 * (9 - 2) == 28 and 2 * 5 + 3 * 4 == 22 and 4 * 3 + 8 == 20
assert 22 - 7 == 15 and 27 + 13 == 40 and 2 * 9 + 5 == 23 and 3 * 7 + 4 == 25
assert 10 - 3 * 6 == -8 and 7 - 4 * 5 == -13 and (5 * 9 + 3) / 4 == 12 and (3 * 7 - 1) / 5 == 4 and 5 * 7 - 9 == 26 and 8 * 6 - 4 == 44
assert 3 * (9 + 5) == 42 and 2 * (15 - 6) == 18 and 21 / 3 + 8 == 15 and 28 / 4 - 2 == 5
assert (-3) ** 2 + 2 * -3 == 3 and (-4) ** 2 - 3 * -4 == 28 and 3 * 4 + 5 == 17 and 2 * 4 + 10 == 18 and 3 * 5 + 5 == 2 * 5 + 10 and 3 * 6 + 5 > 2 * 6 + 10
assert 4 * 2 + 1 == 9 and 2 + 10 == 12 and 4 * 3 + 1 == 3 + 10 and 4 * 4 + 1 > 4 + 10
assert 2 * (2 * 7 + 1 + 5) == 40 and 2 * (3 * 5 - 1 + 4) == 36 and 7 * 4 + 3 == 31 and 5 * 6 - 8 == 22 and (2 * 7.5 + 9) / 2 == 12 and (3 * 10 - 4) / 2 == 13
assert 5 * 7 - 3 * 4 == 23 and 6 * 5 + 11 == 41 and 6 * 7 + 11 == 53 and 6 * 5 - 2 * 8 == 14 and 8 * 6 + 13 == 61
assert 4 + 3 * 7 == 25 and 25 * 2 - 1 == 49 and 34 - 4 * 1 == 30 and 34 - 4 * 4 == 18 and 7 * 23 == 161 and 7 * 20 + 7 * 3 == 161
assert 12 + 2 * 3 == 18 and 4 * 3 == 12 and 12 + 2 * 10 == 32 and 4 * 10 == 40 and 40 - 32 == 8

Ld = {
 "id": "U2-L1", "unit": "Year 8 · Forming and solving equations", "title": "Expressions and equations",
 "objectives": [
  {"n": "1", "short": "Expressions", "head": "Evaluating expressions",
   "text": "I can work out the value of an expression by substituting numbers for its letters.",
   "pos": "Understand expressions as algebraic representations of single numbers with undetermined values; be able to evaluate expressions through substitution; experience manipulating the value of variables", "cycle": "Part 1"},
  {"n": "2", "short": "Equations", "head": "Forming and solving equations",
   "text": "I can write an equation by setting an expression equal to a number, and find the value that makes it true.",
   "pos": "Understand linear equations as expressions 'equated' to a fixed value; experience reasoning solutions to simple linear equations (any method)", "cycle": "Part 2"}],
 "timing": TIMING("evaluating expressions", "forming and solving equations"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Algebra notation", "remind": "3x means 3 × x. x ÷ 4 can be written as a fraction.", "eg": "3x when x = 5 is 15"},
  {"title": "Order of operations", "remind": "Brackets first, then × and ÷, then + and −.", "eg": "2 + 3 × 4 = 14"},
  {"title": "Negative numbers", "remind": "Multiplying by a negative gives a negative.", "eg": "3 × −4 = −12"}],
 "explore": {"title": "expression machine",
  "intro": "A guided investigation, then free play. Slide x and watch the value of the expression change. Then fix a target and find the value of x that hits it.",
  "prompts": ["Does an expression have one value, or many?", "How can you find the x that makes 3x + 2 equal 20?", "Can you find x without sliding, by thinking backwards?", "What happens when there is no whole-number answer?"]},
 "keywords": [KW["expression"], KW["variable"], KW["substitute"], KW["equation"], KW["solution"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L8 Position-to-term rules", "q": "Start at 4. The rule is multiply by 2, then subtract 1. What is the 4th term?", "a": "25"},
  {"tag": "LAST WEEK · Y8 U1 L5 Number grid sequences", "q": "Find the position-to-term rule for 30, 26, 22, 18, …: □ − □n.", "a": "34 − 4n"},
  {"tag": "LAST MONTH · Y7 U17 L1 Percentage number line", "q": "On a number line from 0% to 100%, what percentage is halfway between 40% and 50%?", "a": "45%"},
  {"tag": "LAST YEAR · Y7 U2 L5 Distributivity", "q": "Work out 7 × 23 by splitting 23 into 20 + 3.", "a": "161"}],
 "cycles": [
  {"short": "Expressions", "title": "Evaluating expressions", "los": "Objective 1", "sectionAnim": "sub",
   "concept": {"title": "An expression has no fixed value",
    "points": ["An expression like 3x + 2 has letters and numbers but no equals sign.",
               "Its value depends on the variable: when x = 1 it is 5, when x = 4 it is 14.",
               "To evaluate it, substitute: replace the letter with the number, then follow the order of operations."],
    "key": "Replace the letter, then calculate",
    "graph": tbl(["x", "3x + 2"], [[1, 5], [2, 8], [3, 11], [4, 14]]),
    "notes": "3x means 3 × x, so when x = 4, 3x is 12, not 34."},
   "pairs": [
    {"change": "one variable.",
     "method": {"title": "Substituting", "steps": [["Write the expression with the number in place of the letter.", "4 × 6 + 7"], ["Multiply first.", "24 + 7"], ["Then add or subtract.", "31"]]},
     "ido": {"q": "Work out 4t + 7 when t = 6.", "steps": ["4 × 6 + 7", "24 + 7", "31"]},
     "wedo": {"q": "Work out 5m − 9 when m = 8.", "steps": ["5 × 8 − 9", "40 − 9", "31"]}},
    {"change": "brackets.",
     "method": {"title": "Substituting into brackets", "steps": [["Put the number in.", "2(7 + 9)"], ["Work out the bracket first.", "2 × 16"], ["Then multiply.", "32"]]},
     "ido": {"q": "Work out 2(n + 9) when n = 7.", "steps": ["2(7 + 9)", "2 × 16", "32"]},
     "wedo": {"q": "Work out 5(w − 3) when w = 11.", "steps": ["5(11 − 3)", "5 × 8", "40"]}},
    {"change": "two variables and negatives.",
     "method": {"title": "Two variables", "steps": [["Put each number in its own place.", "6 × 4 − 2 × 5"], ["Work out each product.", "24 − 10"], ["Combine them.", "14"]]},
     "ido": {"q": "Work out 6x − 2y when x = 4 and y = 5.", "steps": ["6 × 4 − 2 × 5", "24 − 10", "14"]},
     "wedo": {"q": "Work out 3c + 4d when c = 7 and d = −2.", "steps": ["3 × 7 + 4 × −2", "21 + −8", "13"]}}],
   "cloze": {"text": "An {expression} has no equals sign, so it has no fixed value. Its value depends on the {variable}. To evaluate it, {substitute} a number for the letter.",
             "extra": ["equation", "solution", "identity"]},
   "mcqs": [
    {"q": "What is 5n − 3 when n = 4?", "opts": ["17", "51", "2", "23"], "ans": "A",
     "why": ["✓ 5 × 4 − 3 = 20 − 3", "Wrote 5n as 54", "Did 5 − 3 first", "Added 3 instead of subtracting"], "notes": ""},
    {"q": "What is 2(x + 3) when x = 5?", "opts": ["16", "13", "10", "11"], "ans": "A",
     "why": ["✓ 2 × (5 + 3) = 2 × 8", "Only multiplied the 5: 2 × 5 + 3", "Ignored the + 3", "Added 2 instead of multiplying"], "notes": ""}],
   "miscons": [
    {"who": "Ali", "task": "Work out 4t + 7 when t = 6.",
     "lines": ["4t = 46", "4t + 7 = 53"], "wrong": 0,
     "why": "4t means 4 × t, so it is 4 × 6 = 24. Writing 46 puts the digits side by side.",
     "fix": ["4t = 4 × 6 = 24", "24 + 7 = 31"],
     "graph": tbl(["t", "4t", "4t + 7"], [[6, 24, 31]]), "notes": "A number next to a letter always means multiply."}],
   "activity": {"title": "Evaluating expressions", "mins": 7,
    "tiers": {"green": [
       {"q": "x = 4. Work out x + 9. (Replace x with 4.)", "a": "13"},
       {"q": "x = 4. Work out 3x. (3x means 3 × x.)", "a": "12"},
       {"q": "x = 4. Work out 3x + 5.", "a": "17"},
       {"q": "y = 6. Work out 2y − 7.", "a": "5"},
       {"q": "m = 3 and n = 5. Work out m + n + 10.", "a": "18"}],
     "yellow": [
       {"q": "Work out 7k − 12 when k = 5.", "a": "23"},
       {"q": "Work out 4(m + 3) when m = 6.", "a": "36"},
       {"q": "Work out (t + 18) ÷ 5 when t = 7.", "a": "5"},
       {"q": "Work out 5c − 2d when c = 6 and d = 4.", "a": "22"},
       {"q": "Work out 3k + 20 when k = −4.", "a": "8"}],
     "red": [
       {"q": "When n = 7, which is bigger, 3n + 4 or 5n − 8? By how much?", "a": "5n − 8, by 2 (27 and 25)"},
       {"q": "A taxi costs 3 + 2m pounds for a journey of m miles. How much does an 8-mile journey cost?", "a": "£19"},
       {"q": "A rectangle is h cm high and w cm wide. Its perimeter is 2(h + w). Work it out when h = 9 and w = 6.5.", "a": "31 cm"},
       {"q": "x = 3 and y = −2. Work out x² + 4y.", "a": "1"},
       {"q": "For which whole number x do x + 10 and 3x have the same value?", "a": "5 (both are 15)"}]}},
   "hinge": {"q": "What is 6 − 2k when k = 4?", "opts": ["−2", "16", "2", "8"], "ans": "A", "fs": "30",
    "why": ["✓ 6 − 2 × 4 = 6 − 8", "Did 6 − 2 first, then × 4", "Took 4 from 6", "Only worked out 2k"], "notes": ""}},
  {"short": "Equations", "title": "Forming and solving equations", "los": "Objective 2", "sectionAnim": "solve",
   "concept": {"title": "An equation fixes the value",
    "points": ["3x + 2 is an expression: it can take many values.",
               "3x + 2 = 17 is an equation: the expression is set equal to a fixed value, so it is only true for one value of x.",
               "The value that makes it true is the solution. Find it by thinking backwards, trying values or using a bar model. Here x = 5."],
    "key": "Expression = fixed value → one solution",
    "graph": bar(3, 5, 2, 17),
    "notes": "Always check: substitute the solution back in. 3 × 5 + 2 = 17 ✓"},
   "pairs": [
    {"change": "one step.",
     "method": {"title": "Undoing one step", "steps": [["What has been done to x?", "x + 9: 9 has been added"], ["Undo it with the inverse operation.", "23 − 9 = 14"], ["Check by substituting.", "14 + 9 = 23 ✓"]]},
     "ido": {"q": "Solve x + 9 = 23.", "steps": ["9 has been added", "x = 23 − 9", "x = 14"]},
     "wedo": {"q": "Solve y − 14 = 30.", "steps": ["14 has been subtracted", "y = 30 + 14", "y = 44"]}},
    {"change": "two steps.",
     "method": {"title": "Undoing two steps", "steps": [["Undo the + or − first.", "3x = 17 − 2 = 15"], ["Then undo the ×.", "x = 15 ÷ 3 = 5"], ["Check.", "3 × 5 + 2 = 17 ✓"]]},
     "ido": {"q": "Solve 3x + 2 = 17.", "steps": ["3x = 15", "x = 15 ÷ 3", "x = 5"], "graph": bar(3, 5, 2, 17)},
     "wedo": {"q": "Solve 5w − 4 = 31.", "steps": ["5w = 35", "w = 35 ÷ 5", "w = 7"]}},
    {"change": "forming the equation.",
     "method": {"title": "Forming an equation", "steps": [["Call the number n and write each step.", "n × 6 + 5"], ["Set it equal to the answer.", "6n + 5 = 47"], ["Solve it.", "6n = 42, n = 7"]]},
     "ido": {"q": "I think of a number, multiply it by 6 and add 5. The answer is 47. Write an equation and solve it.", "steps": ["6n + 5", "6n + 5 = 47", "n = 7"]},
     "wedo": {"q": "I think of a number, subtract 3, then multiply by 4. The answer is 36. Write an equation and solve it.", "steps": ["4(n − 3)", "4(n − 3) = 36", "n − 3 = 9, n = 12"]}}],
   "cloze": {"text": "An {equation} sets an expression equal to a fixed value. The value that makes it true is the {solution}. You can check it by {substituting} it back in.",
             "extra": ["expression", "identity", "variable"]},
   "mcqs": [
    {"q": "Which of these is an equation?", "opts": ["3x + 4 = 19", "3x + 4", "3x + 4x", "x + y"], "ans": "A",
     "why": ["✓ An expression set equal to a value", "An expression: no equals sign", "An expression: no equals sign", "An expression: no equals sign"], "notes": ""},
    {"q": "Solve 2x + 7 = 19.", "opts": ["6", "12", "13", "26"], "ans": "A",
     "why": ["✓ 2x = 12, so x = 6", "Found 2x, but didn't halve it", "Added 7 instead of subtracting: 26 ÷ 2", "Added 7 to 19"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Solve 4x − 3 = 25.",
     "lines": ["4x = 25 − 3 = 22", "x = 22 ÷ 4 = 5.5"], "wrong": 0,
     "why": "3 was subtracted from 4x, so to undo it you add 3: 4x = 28.",
     "fix": ["4x = 25 + 3 = 28", "x = 28 ÷ 4 = 7"],
     "graph": bar(4, 7, 0, 28), "notes": "Check: 4 × 5.5 − 3 = 19, not 25."}],
   "activity": {"title": "Forming and solving equations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. It shows x + x + x + 4 = 19. What do the three x's add up to?", "a": "15"},
       {"q": "Use the diagram. What is x?", "a": "5"},
       {"q": "Solve x + 8 = 20. (What do you add to 8 to make 20?)", "a": "12"},
       {"q": "Solve 6y = 42. (6 times what is 42?)", "a": "7"},
       {"q": "Solve 2k + 1 = 15. (First find 2k.)", "a": "7"}],
     "yellow": [
       {"q": "Solve 5x + 6 = 41.", "a": "7"},
       {"q": "Solve 3m − 8 = 22.", "a": "10"},
       {"q": "Solve 2(n + 4) = 26.", "a": "9"},
       {"q": "Solve d ÷ 4 + 3 = 9.", "a": "24"},
       {"q": "I think of a number, multiply it by 7 and subtract 9. The answer is 40. What is my number?", "a": "7"}],
     "red": [
       {"q": "Is x = 6 the solution of 4x − 5 = 2x + 7? Substitute to check.", "a": "Yes: both sides are 19"},
       {"q": "An equilateral triangle has sides of (x + 3) cm. Its perimeter is 39 cm. Find x.", "a": "10"},
       {"q": "Sam's age is 3 more than twice his sister's age. Sam is 19. How old is his sister?", "a": "8"},
       {"q": "The solution of 3x + c = 26 is x = 7. What is c?", "a": "5"},
       {"q": "Test x + 5 = 5 + x with x = 2 and with x = 10. Is it true for every value of x?", "a": "Yes: it is true for any x"}]},
    "graph": {"tier": "green", **bar(3, 5, 4, 19)}},
   "problem": {"title": "Phone plans",
    "context": "Plan A costs £12 a month plus £2 for each GB of data. Plan B costs £4 for each GB, with no monthly fee.",
    "question": "(a) What does each plan cost for 3 GB? (b) For how many GB do the two plans cost the same? (c) For 10 GB, which plan is cheaper, and by how much?",
    "think": ["Plan A: 12 + 2d. Plan B: 4d, where d is the number of GB.", "Try different numbers of GB, or set 12 + 2d = 4d.", "Substitute d = 10 into both."],
    "graph": tbl(["GB", "Plan A (£)", "Plan B (£)"], [[1, 14, 4], [2, 16, 8], [3, "?", "?"], ["…", "…", "…"]]),
    "answer": ["(a) A: 12 + 2 × 3 = £18. B: 4 × 3 = £12.", "(b) At 6 GB both cost £24: 12 + 2d = 4d when d = 6.", "(c) A: £32, B: £40. Plan A, by £8."],
    "notes": "Plan B is cheaper for small amounts of data; from 6 GB, Plan A wins."},
   "hinge": {"q": "Solve 7 + 4x = 35.", "opts": ["7", "10.5", "28", "42"], "ans": "A", "fs": "30",
    "why": ["✓ 4x = 28, so x = 7", "Added 7: 42 ÷ 4", "Found 4x, but didn't divide by 4", "Added 7 to 35"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Work out 6c + 5 when c = 9.", "59",
        ["6 × 9 = 54", "54 + 5", "59"],
        tw("Work out 8d − 6 when d = 7.", "50", ["8 × 7 = 56", "56 − 6", "50"])),
   item("LO1", "Work out 3(h + 4) when h = 5.", "27",
        ["h + 4 = 9", "3 × 9", "27"],
        tw("Work out 4(s − 2) when s = 9.", "28", ["s − 2 = 7", "4 × 7", "28"])),
   item("LO1", "Work out 2m + 3n when m = 5 and n = 4.", "22",
        ["2 × 5 = 10", "3 × 4 = 12", "22"],
        tw("Work out 4c + d when c = 3 and d = 8.", "20", ["4 × 3 = 12", "12 + 8", "20"])),
   item("LO2", "Use the bar model to solve 2x + 5 = 23.", "x = 9",
        ["2x = 23 − 5 = 18", "x = 18 ÷ 2", "x = 9"],
        tw("Use the bar model to solve 3x + 4 = 25.", "x = 7", ["3x = 21", "x = 21 ÷ 3", "x = 7"], bar(3, 7, 4, 25)), bar(2, 9, 5, 23)),
   item("LO2", "Solve x − 7 = 15.", "x = 22",
        ["7 was subtracted", "x = 15 + 7", "x = 22"],
        tw("Solve y + 13 = 40.", "y = 27", ["13 was added", "y = 40 − 13", "y = 27"]))],
  "silver": [
   item("LO1", "Work out 10 − 3t when t = 6.", "−8",
        ["3 × 6 = 18", "10 − 18", "−8"],
        tw("Work out 7 − 4w when w = 5.", "−13", ["4 × 5 = 20", "7 − 20", "−13"])),
   item("LO1", "Work out (5m + 3) ÷ 4 when m = 9.", "12",
        ["5 × 9 + 3 = 48", "48 ÷ 4", "12"],
        tw("Work out (3n − 1) ÷ 5 when n = 7.", "4", ["3 × 7 − 1 = 20", "20 ÷ 5", "4"])),
   item("LO2", "Solve 5x − 9 = 26.", "x = 7",
        ["5x = 26 + 9 = 35", "x = 35 ÷ 5", "x = 7"],
        tw("Solve 8x − 4 = 44.", "x = 6", ["8x = 48", "x = 48 ÷ 8", "x = 6"])),
   item("LO2", "Solve 3(k + 5) = 42.", "k = 9",
        ["k + 5 = 42 ÷ 3 = 14", "k = 14 − 5", "k = 9"],
        tw("Solve 2(d − 6) = 18.", "d = 15", ["d − 6 = 9", "d = 9 + 6", "d = 15"])),
   item("LO2", "I think of a number. I divide it by 3 and add 8. The answer is 15. Write an equation and find my number.", "n ÷ 3 + 8 = 15, n = 21",
        ["n ÷ 3 + 8 = 15", "n ÷ 3 = 7", "n = 21"],
        tw("I think of a number. I divide it by 4 and subtract 2. The answer is 5. Write an equation and find my number.", "n ÷ 4 − 2 = 5, n = 28", ["n ÷ 4 − 2 = 5", "n ÷ 4 = 7", "n = 28"]))],
  "gold": [
   item("LO1", "When x = −3, work out x² + 2x.", "3",
        ["x² = (−3)² = 9", "2x = −6", "9 − 6 = 3"],
        tw("When y = −4, work out y² − 3y.", "28", ["y² = 16", "3y = −12", "16 − −12 = 28"])),
   item("LO1", "When t = 4, which is bigger: 3t + 5 or 2t + 10? Is it the bigger one for every value of t?", "2t + 10 is bigger (18 against 17). No: they are equal at t = 5, and from t = 6 on, 3t + 5 is bigger.",
        ["t = 4: 17 and 18", "t = 5: 20 and 20", "From t = 6, 3t + 5 is bigger: no"],
        tw("When s = 2, which is bigger: 4s + 1 or s + 10? Is it the bigger one for every value of s?", "s + 10 is bigger (12 against 9). No: they are equal at s = 3, and from s = 4 on, 4s + 1 is bigger.", ["s = 2: 9 and 12", "s = 3: 13 and 13", "From s = 4: no"])),
   item("LO2", "A rectangle is (2x + 1) cm long and 5 cm wide. Its perimeter is 40 cm. Find x.", "x = 7",
        ["2(2x + 1 + 5) = 40", "2x + 6 = 20", "x = 7"],
        tw("A rectangle is (3x − 1) cm long and 4 cm wide. Its perimeter is 36 cm. Find x.", "x = 5", ["2(3x − 1 + 4) = 36", "3x + 3 = 18", "x = 5"])),
   item("LO2", "The solution of □x + 3 = 31 is x = 4. What number goes in the box?", "7",
        ["□ × 4 + 3 = 31", "□ × 4 = 28", "□ = 7"],
        tw("The solution of 5x − c = 22 is x = 6. Find c.", "c = 8", ["30 − c = 22", "c = 30 − 22", "c = 8"])),
   item("LO2", "Mo thinks of a number, doubles it, adds 9, then halves the result. He gets 12. Find his number.", "7.5",
        ["(2n + 9) ÷ 2 = 12", "2n + 9 = 24", "2n = 15, n = 7.5"],
        tw("Jo thinks of a number, triples it, subtracts 4, then halves the result. She gets 13. Find her number.", "10", ["(3n − 4) ÷ 2 = 13", "3n − 4 = 26", "n = 10"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Work out 5x − 3y when x = 7 and y = 4.", "a": "23"},
           {"q": "Solve 6x + 11 = 53.", "a": "x = 7"}],
 "exitB": [{"q": "Work out 6m − 2n when m = 5 and n = 8.", "a": "14"},
           {"q": "Solve 8x + 13 = 61.", "a": "x = 6"}],
 "plenary": {"q": "What is the difference between an expression and an equation?",
   "follow": "Next lesson: equations and identities.",
   "graph": bar(3, 5, 2, 17),
   "notes": "An expression has no equals sign, so its value changes with the variable. An equation sets an expression equal to a fixed value, so only certain values of the letter make it true: the solution."},
}
save(Ld, "u2-l1")
