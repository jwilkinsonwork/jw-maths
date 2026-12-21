# Builds u2-l8.json: Year 8 Unit 2 Lesson 8, Further forming and solving equations
import sys; sys.path.insert(0, "/home/claude/web/u2lib")
from common import *
from kw import KW
import kw8  # adds "consecutive numbers" to KW

A1, A2, A3, A4 = "accent1", "accent2", "accent3", "accent4"
def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def bar(k, X, c, total):
    """k lots of x plus c, under a bar of the total."""
    segs = [(X, "x", A1)] * k + ([(c, str(c), A4)] if c else [])
    return bmod([("", segs)], top=str(total))

# ---------- arithmetic checks: every answer ----------
def ok(lhs, rhs, x): assert abs(lhs(x) - rhs(x)) < 1e-9, (lhs(x), rhs(x))
ok(lambda x: 3 * x + 5, lambda x: 26, 7); ok(lambda x: 2 * x - 7, lambda x: 15, 11); ok(lambda x: 2 * x + 26, lambda x: 50, 12); ok(lambda x: 4 * x, lambda x: 48, 12)
ok(lambda n: 3 * n + 3, lambda n: 63, 20); ok(lambda n: 3 * n + 6, lambda n: 54, 16); ok(lambda n: 3 * n + 3, lambda n: 48, 15)
ok(lambda m: 3 + 2 * m, lambda m: 8 + m, 5); ok(lambda v: 30 + 5 * v, lambda v: 8 * v, 10); ok(lambda w: 40 + 5 * w, lambda w: 10 + 8 * w, 10); ok(lambda t: 100 - 3 * t, lambda t: 20 + 5 * t, 10)
ok(lambda x: 4 * (x + 3), lambda x: 3 * (x + 6), 6); ok(lambda x: 5 * (x + 2), lambda x: 4 * (x + 5), 10); ok(lambda m: 5 + 2 * m, lambda m: 1 + 3 * m, 4)
# activity 1
ok(lambda x: 4 * x + 3, lambda x: 31, 7); ok(lambda x: 5 * x - 4, lambda x: 36, 8); ok(lambda x: 2 * x + 30, lambda x: 46, 8); ok(lambda x: 2 * x + 1, lambda x: 41, 20); ok(lambda x: 2 * x + 3, lambda x: 11, 4)
ok(lambda x: 3 * (x - 6), lambda x: 27, 15); ok(lambda x: 4 * x, lambda x: 56, 14); ok(lambda n: 3 * n + 3, lambda n: 72, 23); ok(lambda x: 5 * x - 5, lambda x: 45, 10); ok(lambda x: x / 2 + 9, lambda x: 16, 14)
ok(lambda n: 3 * n + 6, lambda n: 78, 24); ok(lambda x: 5 * x + 20, lambda x: 70, 10); ok(lambda x: 3 * x - 4, lambda x: x + 10, 7); ok(lambda x: 4 * x + 12, lambda x: 60, 12); ok(lambda n: 4 * n + 12, lambda n: 64, 13)
assert 3 * 14 == 42 and 23 + 2 == 25 and 2 * (12 + 4) == 32 and 13 + 6 == 19
# activity 2
ok(lambda m: 5 + 2 * m, lambda m: 3 * m, 5); ok(lambda d: 20 + 3 * d, lambda d: 32 + d, 6); ok(lambda h: 12 + 4 * h, lambda h: 6 * h, 6); ok(lambda x: 2 * x + 9, lambda x: 5 * x, 3); ok(lambda x: 4 * (x + 1), lambda x: 3 * (x + 3), 5)
ok(lambda m: 4 + 3 * m, lambda m: 10 + 2 * m, 6); assert 4 + 18 == 22; ok(lambda w: 50 - 4 * w, lambda w: 14 + 5 * w, 4); ok(lambda x: 6 * (x + 2), lambda x: 4 * (2 * x - 1), 8); ok(lambda x: 4 * x - 7, lambda x: 2 * x + 13, 10); ok(lambda m: 15 * m, lambda m: 60 + 10 * m, 12)
ok(lambda x: 4 * x + 12, lambda x: 2 * (x + 12), 6); ok(lambda t: 200 - 6 * t, lambda t: 40 + 4 * t, 16); assert 200 - 96 == 104; ok(lambda x: 2 * (3 * x - 2) + 8, lambda x: 4 * (x + 3), 4); assert 4 + 3 == 7
ok(lambda x: 2 * x + 15, lambda x: 5 * x - 6, 7); assert 24 + 2 * 8 == 5 * 8 and 24 + 2 * 9 < 5 * 9
# problem
ok(lambda n: 180 + 5 * n, lambda n: 8 * n, 60); assert 8 * 75 - (180 + 5 * 75) == 45 and 180 + 5 * 20 == 280 and 180 + 5 * 40 == 380 and 180 + 5 * 80 == 580
# tiered
ok(lambda x: 6 * x - 5, lambda x: 37, 7); ok(lambda x: 4 * x + 9, lambda x: 45, 9); ok(lambda n: 3 * n + 3, lambda n: 57, 18); ok(lambda n: 3 * n + 3, lambda n: 99, 32)
ok(lambda x: 2 * x + 6, lambda x: 40, 17); ok(lambda x: 4 * x, lambda x: 52, 13); ok(lambda m: 2 + 3 * m, lambda m: 10 + m, 4); ok(lambda m: 5 + 4 * m, lambda m: 20 + m, 5); ok(lambda x: 5 * x, lambda x: 2 * x + 18, 6); ok(lambda x: 7 * x, lambda x: 3 * x + 28, 7)
ok(lambda x: 2 * x + 36, lambda x: 60, 12); ok(lambda x: 2 * x + 60, lambda x: 80, 10); ok(lambda n: 3 * n + 6, lambda n: 69, 21); ok(lambda n: 3 * n + 6, lambda n: 96, 30)
ok(lambda w: 60 - 5 * w, lambda w: 15 + 4 * w, 5); assert 60 - 25 == 35; ok(lambda w: 80 - 6 * w, lambda w: 20 + 4 * w, 6); assert 80 - 36 == 44
ok(lambda x: 5 * (x + 1), lambda x: 4 * (x + 4), 11); assert 5 * 12 == 60; ok(lambda x: 6 * (x - 1), lambda x: 3 * (x + 4), 6); assert 6 * 5 == 30
ok(lambda m: 18 * m, lambda m: 72 + 12 * m, 12); ok(lambda m: 25 * m, lambda m: 90 + 15 * m, 9)
ok(lambda x: 3 * x + 10, lambda x: 2 * (x + 10), 10); ok(lambda x: 5 * x + 8, lambda x: 3 * (x + 8), 8)
ok(lambda n: 4 * n + 6, lambda n: 3 * n + 2, -4); ok(lambda n: 3 * n + 3, lambda n: n + 2 + 15, 7)
ok(lambda x: 2 * (2 * x + 3 + x - 1), lambda x: 4 * (x + 4), 6); ok(lambda x: 2 * (2 * x + 3), lambda x: 3 * (x + 4), 6)
assert 30 + 4 * 12 == 78 and 7 * 12 == 84 and 40 + 3 * 6 == 58 and 8 * 6 == 48
ok(lambda x: 2 * (x + 4), lambda x: 30, 11); ok(lambda x: 5 * (x - 3), lambda x: 35, 10)
# exit tickets and Do Now
ok(lambda x: 5 * x + 4, lambda x: 39, 7); ok(lambda m: 6 + 3 * m, lambda m: 5 * m, 3); ok(lambda n: 3 * n + 3, lambda n: 51, 16); ok(lambda x: 2 * x + 14, lambda x: 4 * x, 7)
ok(lambda x: 4 * x + 20, lambda x: 180, 40); ok(lambda x: 2 * x + 3, lambda x: 25, 11); assert round(80 * 1.15) == 92 and 8 * 6 == 48

PLAN = tbl(["miles (m)", "A: 3 + 2m", "B: 8 + m"], [[3, 9, 11], [5, 13, 13], [7, 17, 15]], hl=[1])
SQ = lambda s: [[0, 0], [s, 0], [s, s], [0, s]]
RECT = lambda w, h: [[0, 0], [w, 0], [w, h], [0, h]]

Ld = {
 "id": "U2-L8", "unit": "Year 8 · Forming and solving equations", "title": "Further forming and solving equations",
 "objectives": [
  {"n": "1", "short": "Words", "head": "Words into equations",
   "text": "I can turn number puzzles, ages and consecutive numbers into equations, solve them and answer the question asked.",
   "pos": "Understand written algebra as a representation of relationships embedded in various contexts and problems; be able to represent the algebraic relationships embedded within various problems and contexts", "cycle": "Part 1"},
  {"n": "2", "short": "Two situations", "head": "When two amounts are equal",
   "text": "I can form and solve an equation with the unknown on both sides when two situations give the same amount.",
   "pos": "Be able to form and solve linear equations from various contexts; experience interpreting algebraic relationships from various contexts", "cycle": "Part 2"}],
 "timing": TIMING("words into equations", "when two amounts are equal"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "x on both sides", "remind": "Take the smaller x term from both sides.", "eg": "3 + 2m = 8 + m → m = 5"},
  {"title": "Expanding brackets", "remind": "Multiply every term inside.", "eg": "4(x + 3) = 4x + 12"},
  {"title": "Perimeter", "remind": "Add all the sides.", "eg": "a square of side x + 1: 4x + 4"}],
 "explore": {"title": "story to equation",
  "intro": "A guided investigation, then free play. Read the story and build its equation. The bars are drawn to scale with the real answer hidden: they only match when your equation tells the story. Then solve it and answer the question.",
  "prompts": ["Which words became the x terms, and which became numbers?", "Why do the bars only match for the right equation?", "Is x always the answer to the question?", "What word in a story tells you to set two things equal?"]},
 "keywords": [KW["unknown"], KW["expression"], KW["equation"], KW["consecutive numbers"], KW["solution"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L7 Solving geometric problems", "q": "The angles in a triangle are x, x + 20 and 2x. Find x.", "a": "x = 40"},
  {"tag": "LAST WEEK · Y8 U2 L4 Bar modelling", "q": "Amy has x stickers. Ben has 3 more than Amy. Together they have 25. Find x.", "a": "x = 11"},
  {"tag": "LAST MONTH · Y7 U17 L8 Percentage increase and decrease", "q": "Increase 80 by 15%.", "a": "92"},
  {"tag": "LAST YEAR · Y7 U3 L4 More ‘lots of’", "q": "48 is 8 lots of what number?", "a": "6"}],
 "cycles": [
  {"short": "Words", "title": "Words into equations", "los": "Objective 1", "sectionAnim": "words",
   "concept": {"title": "Turn the words into algebra",
    "points": ["Name the unknown with a letter: let x be the number, the age, or the cost.",
               "Translate each phrase: ‘three times’ → 3x, ‘5 more than’ → + 5, ‘is’ or ‘gives’ → =.",
               "Solve, then answer the question in words, with units. x isn't always the answer asked for."],
    "key": "Name it, write it, solve it, answer it",
    "graph": bar(3, 7, 5, 26),
    "notes": "I think of a number, multiply it by 3 and add 5. I get 26: 3x + 5 = 26, so x = 7."},
   "pairs": [
    {"change": "a number puzzle.",
     "method": {"title": "A number puzzle", "steps": [["Let x be the number.", "x"], ["Write each step in order.", "3x + 5 = 26"], ["Solve and answer.", "x = 7"]]},
     "ido": {"q": "I think of a number, multiply it by 3 and add 5. The answer is 26. What is my number?", "steps": ["Let x be the number", "3x + 5 = 26", "3x = 21, so the number is 7"], "graph": bar(3, 7, 5, 26)},
     "wedo": {"q": "I think of a number, double it and take away 7. The answer is 15. What is my number?", "steps": ["Let x be the number", "2x − 7 = 15", "2x = 22, so the number is 11"]}},
    {"change": "two people's ages.",
     "method": {"title": "Ages", "steps": [["Let x be the younger age.", "Sam: x, Mum: x + 26"], ["Add them for the total.", "2x + 26 = 50"], ["Solve, then find each age.", "x = 12: 12 and 38"]]},
     "ido": {"q": "Mum is 26 years older than Sam. Their ages add up to 50. How old is each of them?", "steps": ["Sam: x, Mum: x + 26", "2x + 26 = 50, so x = 12", "Sam is 12 and Mum is 38"], "graph": bmod([("Sam", [(12, "x", A1)]), ("Mum", [(12, "x", A1), (26, "26", A4)])], brace="50")},
     "wedo": {"q": "Kim is 3 times as old as Jo. Their ages add up to 48. How old is each of them?", "steps": ["Jo: x, Kim: 3x", "4x = 48, so x = 12", "Jo is 12 and Kim is 36"]}},
    {"change": "consecutive numbers.",
     "method": {"title": "Consecutive numbers", "steps": [["Let the smallest be n.", "n, n + 1, n + 2"], ["Add them.", "3n + 3 = 63"], ["Solve and list them.", "n = 20: 20, 21, 22"]]},
     "ido": {"q": "Three consecutive numbers add up to 63. Find them.", "steps": ["n + n + 1 + n + 2 = 63", "3n + 3 = 63, so n = 20", "20, 21 and 22"]},
     "wedo": {"q": "Three consecutive even numbers add up to 54. Find them.", "steps": ["n + n + 2 + n + 4 = 54", "3n + 6 = 54, so n = 16", "16, 18 and 20"]}}],
   "cloze": {"text": "First, name the {unknown} with a letter. Then turn the words into an {equation}. Solve it, then answer the {question} that was asked.",
             "extra": ["identity", "perimeter", "coefficient"]},
   "mcqs": [
    {"q": "A number times 4, minus 3, is 25. Which equation?", "opts": ["4x − 3 = 25", "4(x − 3) = 25", "3 − 4x = 25", "4x = 25 − 3"], "ans": "A",
     "why": ["✓ times 4 first, then minus 3", "Took 3 away before multiplying", "The wrong way round", "Moved the 3 the wrong way"], "notes": ""},
    {"q": "Ali is 5 years older than Bea. Their ages total 31. How old is Bea?", "opts": ["13", "18", "15.5", "26"], "ans": "A",
     "why": ["✓ 2x + 5 = 31, so 2x = 26", "That's Ali's age", "Ignored the 5: 31 ÷ 2", "Took 5 from 31 and stopped"], "notes": ""}],
   "miscons": [
    {"who": "Zac", "task": "Three consecutive numbers add up to 48. Find them.",
     "lines": ["x + x + 1 + x + 1 = 48", "3x + 2 = 48", "x = 15.33…"], "wrong": 0,
     "why": "The third number is x + 2, not x + 1. A fraction answer is a warning sign: consecutive numbers are whole numbers.",
     "fix": ["x + x + 1 + x + 2 = 48", "3x + 3 = 48", "x = 15: 15, 16 and 17"],
     "graph": bmod([("1st", [(15, "x", A1)]), ("2nd", [(15, "x", A1), (1, "1", A4)]), ("3rd", [(15, "x", A1), (2, "2", A4)])], brace="48"), "notes": "Check: 15 + 16 + 17 = 48 ✓"}],
   "activity": {"title": "Words into equations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the bar model. I think of a number, multiply it by 4 and add 3. I get 31. Find the number.", "a": "7"},
       {"q": "I think of a number, multiply it by 5 and take away 4. I get 36. Find the number.", "a": "8"},
       {"q": "Tom is x years old. His dad is 30 years older. Their ages add up to 46. Find x.", "a": "8"},
       {"q": "Two consecutive numbers add up to 41. Find the smaller one.", "a": "20"},
       {"q": "A pen costs £x. A book costs £3 more than the pen. Together they cost £11. Find x.", "a": "4"}],
     "yellow": [
       {"q": "I think of a number, subtract 6, then multiply by 3. I get 27. Find the number.", "a": "15"},
       {"q": "Kim is 3 times as old as Jo. Their ages add up to 56. How old is Kim?", "a": "42"},
       {"q": "Three consecutive numbers add up to 72. Find the largest.", "a": "25"},
       {"q": "Ali has £x. Bea has twice as much as Ali. Cal has £5 less than Bea. Together they have £45. Find x.", "a": "10"},
       {"q": "I think of a number, halve it and add 9. I get 16. Find the number.", "a": "14"}],
     "red": [
       {"q": "Three consecutive even numbers add up to 78. Find the smallest.", "a": "24"},
       {"q": "Mum is 4 times as old as Ella. In 10 years' time their ages will add up to 70. How old is Ella now?", "a": "10"},
       {"q": "I think of a number, multiply it by 3 and subtract 4. I get the same as adding 10 to the number. Find the number.", "a": "7"},
       {"q": "Amy gets x sweets. Ben gets 4 more than Amy. Cat gets twice as many as Ben. There are 60 sweets. How many does Cat get?", "a": "32"},
       {"q": "Four consecutive odd numbers add up to 64. Find the largest.", "a": "19"}]},
    "graph": {"tier": "green", **bar(4, 7, 3, 31)}},
   "hinge": {"q": "Three consecutive numbers add up to 45. Find the smallest.", "opts": ["14", "15", "13", "16"], "ans": "A", "fs": "30",
    "why": ["✓ 3n + 3 = 45, so n = 14", "That's the middle one: 45 ÷ 3", "Used n, n + 2, n + 4", "That's the largest"], "notes": ""}},
  {"short": "Two situations", "title": "When two amounts are equal", "los": "Objective 2", "sectionAnim": "plans",
   "concept": {"title": "Set the two amounts equal",
    "points": ["Taxi A charges £3 plus £2 a mile. Taxi B charges £8 plus £1 a mile. They cost the same when 3 + 2m = 8 + m.",
               "Solve: take m from both sides, then 3: m = 5. Substitute to check: both cost £13.",
               "Listen for the words that mean equal: ‘the same as’, ‘equal’, ‘both have’."],
    "key": "Same amount → set the two expressions equal",
    "graph": PLAN,
    "notes": "The table shows the gap closing, then switching round: they are equal at 5 miles."},
   "pairs": [
    {"change": "two price plans.",
     "method": {"title": "Two plans", "steps": [["Write each cost with the same letter.", "3 + 2m and 8 + m"], ["Set them equal.", "3 + 2m = 8 + m"], ["Solve and check.", "m = 5: both cost £13"]]},
     "ido": {"q": "Taxi A charges £3 plus £2 a mile. Taxi B charges £8 plus £1 a mile. For how many miles do they cost the same?", "steps": ["3 + 2m = 8 + m", "3 + m = 8, so m = 5", "5 miles: both cost £13"], "graph": PLAN},
     "wedo": {"q": "Gym A charges £30 to join plus £5 a visit. Gym B charges £8 a visit. After how many visits do they cost the same?", "steps": ["30 + 5v = 8v", "30 = 3v, so v = 10", "10 visits: both cost £80"]}},
    {"change": "amounts that change over time.",
     "method": {"title": "Equal after some time", "steps": [["Write each amount after w weeks.", "40 + 5w and 10 + 8w"], ["Set them equal.", "40 + 5w = 10 + 8w"], ["Solve.", "w = 10: £90 each"]]},
     "ido": {"q": "Amy has £40 and saves £5 a week. Ben has £10 and saves £8 a week. After how many weeks do they have the same amount?", "steps": ["40 + 5w = 10 + 8w", "30 = 3w, so w = 10", "10 weeks: £90 each"]},
     "wedo": {"q": "Tank A holds 100 litres and loses 3 litres a minute. Tank B holds 20 litres and gains 5 litres a minute. When do they hold the same?", "steps": ["100 − 3t = 20 + 5t", "80 = 8t, so t = 10", "After 10 minutes: 70 litres each"]}},
    {"change": "two shapes.",
     "method": {"title": "Equal perimeters", "steps": [["Write each perimeter.", "4(x + 3) and 3(x + 6)"], ["Set them equal and expand.", "4x + 12 = 3x + 18"], ["Solve.", "x = 6: both 36 cm"]]},
     "ido": {"q": "A square has sides of (x + 3) cm. An equilateral triangle has sides of (x + 6) cm. Their perimeters are equal. Find x.", "steps": ["4(x + 3) = 3(x + 6)", "4x + 12 = 3x + 18, so x = 6", "Both perimeters are 36 cm"], "graph": polys([pp(SQ(4), sides=[{"i": i, "t": "x + 3"} for i in range(4)]), pp([[0, 0], [4.6, 0], [2.3, 3.98]], sides=[{"i": i, "t": "x + 6"} for i in range(3)])], cols=2)},
     "wedo": {"q": "A regular pentagon has sides of (x + 2) cm. A square has sides of (x + 5) cm. Their perimeters are equal. Find x.", "steps": ["5(x + 2) = 4(x + 5)", "5x + 10 = 4x + 20, so x = 10", "Both perimeters are 60 cm"]}}],
   "cloze": {"text": "When two amounts are the {same}, set their expressions {equal} to each other. Then solve, and {check} by substituting into both.",
             "extra": ["add", "identity", "double"]},
   "mcqs": [
    {"q": "Plan A costs £10 plus £3 a month. Plan B costs £4 a month. After how many months do they cost the same?", "opts": ["10", "40", "14", "1"], "ans": "A",
     "why": ["✓ 10 + 3m = 4m, so m = 10", "That's the cost, not the months", "Added 10 and 4", "Took 3 from 4 and stopped"], "notes": ""},
    {"q": "A square's side is x + 2. An equilateral triangle's side is x + 5. Equal perimeters. Find x.", "opts": ["7", "36", "23", "3"], "ans": "A",
     "why": ["✓ 4x + 8 = 3x + 15", "That's the perimeter", "Added 8 instead of taking it away", "Compared the sides, not the perimeters"], "notes": ""}],
   "miscons": [
    {"who": "Ana", "task": "Taxi A charges £5 plus £2 a mile. Taxi B charges £1 plus £3 a mile. For how many miles do they cost the same?",
     "lines": ["5 + 2m = 1 + 3m", "6 = m", "m = 6"], "wrong": 1,
     "why": "Taking 2m from both sides gives 5 = 1 + m. Then take 1 from both sides: 4 = m, not 6.",
     "fix": ["5 + 2m = 1 + 3m", "5 = 1 + m", "m = 4: both cost £13"],
     "graph": tbl(["miles (m)", "A: 5 + 2m", "B: 1 + 3m"], [[2, 9, 7], [6, 17, 19]]), "notes": "Check: 5 + 8 = 13 and 1 + 12 = 13 ✓"}],
   "activity": {"title": "When two amounts are equal", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. Plan A costs 5 + 2m. Plan B costs 3m. Solve 5 + 2m = 3m.", "a": "5"},
       {"q": "Jo has 20 stickers and gets 3 a day. Li has 32 stickers and gets 1 a day. After how many days do they have the same?", "a": "6"},
       {"q": "Shop A charges £12 plus £4 an hour. Shop B charges £6 an hour. After how many hours is the cost the same?", "a": "6"},
       {"q": "Twice a number, plus 9, is the same as 5 times the number. Find the number.", "a": "3"},
       {"q": "A square has sides x + 1. An equilateral triangle has sides x + 3. Their perimeters are equal. Find x.", "a": "5"}],
     "yellow": [
       {"q": "Taxi A charges £4 plus £3 a mile. Taxi B charges £10 plus £2 a mile. What do they cost when they cost the same?", "a": "£22"},
       {"q": "Amy has £50 and spends £4 a week. Ben has £14 and saves £5 a week. After how many weeks do they have the same?", "a": "4"},
       {"q": "A regular hexagon has sides x + 2. A square has sides 2x − 1. Their perimeters are equal. Find x.", "a": "8"},
       {"q": "Four times a number, minus 7, equals twice the number plus 13. Find the number.", "a": "10"},
       {"q": "Phone A costs £15 a month. Phone B costs £60 up front, then £10 a month. After how many months is the total the same?", "a": "12"}],
     "red": [
       {"q": "Kai is 4 times as old as his sister. In 12 years he will be twice as old as her. How old is his sister now?", "a": "6"},
       {"q": "Tank A has 200 litres and loses 6 litres a minute. Tank B has 40 litres and gains 4 litres a minute. How much is in each when they are equal?", "a": "104 litres"},
       {"q": "A rectangle is (3x − 2) by 4. A square has sides x + 3. Their perimeters are equal. How long is the square's side?", "a": "7"},
       {"q": "Ed thinks of a number. Doubling it and adding 15 gives the same as multiplying it by 5 and taking 6. Find the number.", "a": "7"},
       {"q": "Plan A costs £24 plus £2 a ticket. Plan B costs £5 a ticket. What is the smallest number of tickets for which Plan A is cheaper?", "a": "9"}]},
    "graph": {"tier": "green", **tbl(["m", "A: 5 + 2m", "B: 3m"], [[1, 7, 3], [2, 9, 6], [3, 11, 9]])}},
   "problem": {"title": "The school trip",
    "context": "Coach company A charges £180 plus £5 for each student. Company B charges £8 for each student. Let n be the number of students.",
    "question": "(a) The two companies cost the same when 180 + 5n = □n. What goes in the box? (b) Solve the equation to find n. (c) 75 students are going. How much cheaper (£) is the cheaper company?",
    "think": ["Company B's cost is 8 lots of n.", "Take 5n from both sides, then divide.", "Work out both costs for n = 75 and subtract."],
    "graph": tbl(["students (n)", "A: 180 + 5n", "B: 8n"], [[20, 280, 160], [40, 380, 320], [80, 580, 640]]),
    "answer": ["(a) 8.", "(b) 180 + 5n = 8n, so 180 = 3n and n = 60.", "(c) A: 180 + 375 = £555. B: 8 × 75 = £600. A is £45 cheaper."],
    "notes": "For fewer than 60 students B is cheaper; for more than 60, A is cheaper. The table shows the switch between 40 and 80."},
   "hinge": {"q": "Plan A costs 6 + 4m. Plan B costs 18 + m. When are they equal?", "opts": ["4", "22", "8", "6"], "ans": "A", "fs": "30",
    "why": ["✓ 3m = 12, so m = 4", "That's the cost, not m", "Added the 6: 3m = 24", "Ignored the 6: 18 ÷ 3"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "I think of a number, multiply it by 6 and subtract 5. I get 37. Find the number.", "7",
        ["6x − 5 = 37", "6x = 42", "x = 7"],
        tw("I think of a number, multiply it by 4 and add 9. I get 45. Find the number.", "9", ["4x + 9 = 45", "4x = 36", "x = 9"])),
   item("LO1", "Three consecutive numbers add up to 57. Find them.", "18, 19 and 20",
        ["n + n + 1 + n + 2 = 57", "3n + 3 = 57, so n = 18", "18, 19 and 20"],
        tw("Three consecutive numbers add up to 99. Find them.", "32, 33 and 34", ["3n + 3 = 99", "n = 32", "32, 33, 34"])),
   item("LO1", "Use the bar model. Ann has x sweets. Bo has 6 more than Ann. Together they have 40. Find x.", "17",
        ["x + x + 6 = 40", "2x = 34", "x = 17"],
        tw("Cy has x sweets. Di has 3 times as many. Together they have 52. Find x.", "13", ["x + 3x = 52", "4x = 52", "x = 13"]), graph=bmod([("Ann", [(17, "x", A1)]), ("Bo", [(17, "x", A1), (6, "6", A4)])], brace="40")),
   item("LO2", "Taxi A charges £2 plus £3 a mile. Taxi B charges £10 plus £1 a mile. For how many miles do they cost the same?", "4 miles",
        ["2 + 3m = 10 + m", "2 + 2m = 10", "m = 4"],
        tw("Taxi A charges £5 plus £4 a mile. Taxi B charges £20 plus £1 a mile. For how many miles do they cost the same?", "5 miles", ["5 + 4m = 20 + m", "3m = 15", "m = 5"])),
   item("LO2", "Five times a number is the same as twice the number plus 18. Find the number.", "6",
        ["5x = 2x + 18", "3x = 18", "x = 6"],
        tw("Seven times a number equals three times the number plus 28. Find the number.", "7", ["7x = 3x + 28", "4x = 28", "x = 7"]))],
  "silver": [
   item("LO1", "Mum is 28 years older than Dev. In 4 years' time their ages will add up to 60. How old is Dev now?", "12",
        ["(x + 4) + (x + 32) = 60", "2x + 36 = 60", "x = 12"],
        tw("Gran is 50 years older than Fay. In 5 years' time their ages will add up to 80. How old is Fay now?", "10", ["(x + 5) + (x + 55) = 80", "2x + 60 = 80", "x = 10"])),
   item("LO1", "Three consecutive odd numbers add up to 69. Find them.", "21, 23 and 25",
        ["n + n + 2 + n + 4 = 69", "3n + 6 = 69, so n = 21", "21, 23 and 25"],
        tw("Three consecutive even numbers add up to 96. Find them.", "30, 32 and 34", ["3n + 6 = 96", "n = 30", "30, 32, 34"])),
   item("LO2", "Amy has £60 and spends £5 a week. Ben has £15 and saves £4 a week. After how many weeks do they have the same, and how much is it?", "5 weeks: £35 each",
        ["60 − 5w = 15 + 4w", "45 = 9w, so w = 5", "60 − 25 = £35"],
        tw("Cal has £80 and spends £6 a week. Dee has £20 and saves £4 a week. When do they have the same, and how much?", "6 weeks: £44 each", ["80 − 6w = 20 + 4w", "60 = 10w, w = 6", "£44"])),
   item("LO2", "A regular pentagon has sides of (x + 1) cm. A square has sides of (x + 4) cm. Their perimeters are equal. Find the perimeter.", "60 cm",
        ["5(x + 1) = 4(x + 4)", "5x + 5 = 4x + 16, so x = 11", "5 × 12 = 60 cm"],
        tw("A regular hexagon has sides of (x − 1) cm. An equilateral triangle has sides of (x + 4) cm. Equal perimeters. Find the perimeter.", "30 cm", ["6(x − 1) = 3(x + 4)", "6x − 6 = 3x + 12, x = 6", "6 × 5 = 30 cm"])),
   item("LO2", "Phone A costs £18 a month. Phone B costs £72 up front, then £12 a month. After how many months does B become cheaper?", "After 12 months (from month 13)",
        ["18m = 72 + 12m", "6m = 72, so m = 12", "Equal at 12 months; B is cheaper after that"],
        tw("Phone A costs £25 a month. Phone B costs £90 up front, then £15 a month. When does B become cheaper?", "After 9 months (from month 10)", ["25m = 90 + 15m", "10m = 90, m = 9", "B is cheaper after 9 months"]))],
  "gold": [
   item("LO2", "Kai is 3 times as old as Lou. In 10 years' time Kai will be twice as old as Lou. How old are they now?", "Lou 10, Kai 30",
        ["3x + 10 = 2(x + 10)", "3x + 10 = 2x + 20", "x = 10: Lou 10, Kai 30"],
        tw("Max is 5 times as old as Nia. In 8 years' time he will be 3 times as old as her. How old are they now?", "Nia 8, Max 40", ["5x + 8 = 3(x + 8)", "2x = 16", "x = 8"])),
   item("LO1", "The sum of four consecutive numbers is 2 more than three times the smallest. Find the numbers.", "−4, −3, −2 and −1",
        ["n + n + 1 + n + 2 + n + 3 = 3n + 2", "4n + 6 = 3n + 2", "n = −4"],
        tw("The sum of three consecutive numbers is 15 more than the largest. Find the numbers.", "7, 8 and 9", ["3n + 3 = n + 2 + 15", "2n = 14", "n = 7"])),
   item("LO2", "Use the diagram. The rectangle and the square have the same perimeter. Find x.", "6",
        ["Rectangle: 2(2x + 3) + 2(x − 1) = 6x + 4", "Square: 4(x + 4) = 4x + 16", "6x + 4 = 4x + 16, so x = 6"],
        tw("A rectangle is (x + 5) by (x − 2). An equilateral triangle has sides of x + 4. Their perimeters are equal. Find x.", "6", ["2(x + 5) + 2(x − 2) = 4x + 6", "3(x + 4) = 3x + 12", "x = 6"]),
        graph=polys([pp(RECT(6, 2.2), sides=[{"i": 0, "t": "2x + 3"}, {"i": 1, "t": "x − 1"}]), pp(SQ(4), sides=[{"i": 0, "t": "x + 4"}])], cols=2)),
   item("LO2", "Plan A costs £30 plus £4 a ticket. Plan B costs £7 a ticket. Ola buys 12 tickets. Which plan should she choose, and how much does she save?", "Plan A, saving £6",
        ["A: 30 + 48 = £78", "B: 7 × 12 = £84", "Plan A is £6 cheaper (they're equal at 10 tickets)"],
        tw("Plan A costs £40 plus £3 a ticket. Plan B costs £8 a ticket. Pat buys 6 tickets. Which plan, and what is the saving?", "Plan B, saving £10", ["A: 40 + 18 = £58", "B: £48", "B saves £10"])),
   item("LO1", "Rhys writes ‘add 4, then double’ as 2x + 4. Explain his mistake. The answer is 30: find his number.", "He doubled x but not the 4. 2(x + 4) = 30, so x = 11",
        ["Add 4 first: x + 4", "Then double all of it: 2(x + 4) = 30", "x + 4 = 15, so x = 11"],
        tw("Sia writes ‘subtract 3, then multiply by 5’ as 5x − 3. The answer is 35. Find her number.", "5(x − 3) = 35, so x = 10", ["Subtract first: x − 3", "5(x − 3) = 35", "x = 10"]))]},
 "exitWritten": True,
 "exitA": [{"q": "I think of a number, multiply it by 5 and add 4. I get 39. Find the number.", "a": "7"},
           {"q": "Plan A costs £6 plus £3 a month. Plan B costs £5 a month. After how many months do they cost the same?", "a": "3"}],
 "exitB": [{"q": "Three consecutive numbers add up to 51. Find the smallest.", "a": "16"},
           {"q": "Twice a number, plus 14, is the same as four times the number. Find the number.", "a": "7"}],
 "plenary": {"q": "Which words in a problem tell you to multiply, add, or set two things equal?",
   "follow": "Next lesson: Unit 3 (inequalities), describing sets of numbers.",
   "graph": tbl(["the words", "the algebra"], [["three times, triple", "3x"], ["5 more than", "+ 5"], ["5 less than", "− 5"], ["consecutive", "n, n + 1, n + 2"], ["is, gives, the same as", "="]]),
   "notes": "Name the unknown, write the equation, solve it, then answer the question that was asked, with units."},
}
save(Ld, "u2-l8")
