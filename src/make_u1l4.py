# Builds u1-l4.json: Year 8 Unit 1 Lesson 4, Position-to-term rules
# L.O.1 use a position-to-term rule (dn + c) to work out terms, and to decide whether / where a number is in the sequence
# L.O.2 find the position-to-term rule of an ascending linear sequence (difference × n + zero term), and reason with rules
import sys; sys.path.insert(0, "/home/claude/web/u1lib")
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
def S(terms, **o): return {"seq": dict({"terms": list(terms), "diff": True}, **o)}
R = lambda d, c, n: d * n + c
seq = lambda d, c, k=4: [R(d, c, n) for n in range(1, k + 1)]
# every number used below, checked
assert 6 + 9 * 5 == 51 and 80 * 115 // 100 == 92 and 4.5 / 3 * 5 == 7.5 and round(3.7 * 100) == 370
assert seq(4, 3) == [7, 11, 15, 19] and seq(6, -2) == [4, 10, 16, 22] and R(4, 3, 50) == 203 and R(7, -5, 100) == 695
assert R(4, 3, 20) == 83 and 98 % 3 and R(5, 2, 10) == 52 and R(3, 4, 10) == 34 and R(5, 1, 15) == 76 and R(3, 2, 4) == 14
assert seq(3, 2) == [5, 8, 11, 14] and R(3, 2, 5) == 17 and R(3, 2, 10) == 32 and R(3, 2, 9) == 29
assert seq(5, -3, 3) == [2, 7, 12] and R(8, 5, 40) == 325 and R(7, 3, 21) == 150 and R(6, 5, 32) == 197 < 200 < R(6, 5, 33) == 203
assert R(5, 2, 9) == R(3, 20, 9) == 47 and R(6, -4, 20) == 116
assert seq(4, 3) == [7, 11, 15, 19] and seq(6, -1) == [5, 11, 17, 23] and seq(3, 17) == [20, 23, 26, 29] and seq(9, 6) == [15, 24, 33, 42]
assert seq(5, 2) == [7, 12, 17, 22] and seq(3, 1) == [4, 7, 10, 13] and seq(5, 4, 3) == [9, 14, 19] and seq(4, 1) == [5, 9, 13, 17]
assert seq(5, 3) == [8, 13, 18, 23] and seq(4, 2) == [6, 10, 14, 18] and R(4, 2, 25) == 102 and seq(7, 2) == [9, 16, 23, 30] and seq(8, -5) == [3, 11, 19, 27]
assert seq(6, 19) == [25, 31, 37, 43] and R(6, 19, 50) == 319 and R(5, 5, 3) == 20 and R(5, 5, 7) == 40 and R(7, 0, 10) == R(3, 40, 10) and R(7, 0, 11) > R(3, 40, 11)
assert R(15, 20, 12) == 200 and R(15, 20, 5) == R(19, 0, 5) == 95 and R(15, 20, 6) < R(19, 0, 6) and seq(15, 20) == [35, 50, 65, 80]
assert seq(6, 5) == [11, 17, 23, 29] and seq(5, 1) == [6, 11, 16, 21] and R(5, 1, 6) == 31 and R(3, 2, 7) == 23 and seq(2, 7) == [9, 11, 13, 15] and seq(3, -1) == [2, 5, 8, 11]
assert R(4, -3, 100) == 397 and R(9, 2, 100) == 902 and seq(2, 2) == [4, 6, 8, 10] and seq(10, 0) == [10, 20, 30, 40] and seq(7, -5) == [2, 9, 16, 23]
assert R(6, 7, 15) == 97 and R(9, -4, 19) == 167 and R(3, 5, 65) == 200 and 298 % 7 and seq(3, 27) == [30, 33, 36, 39] and seq(8, 42) == [50, 58, 66, 74]
assert seq(4, -2) == [2, 6, 10, 14] and seq(9, 3) == [12, 21, 30, 39] and R(9, 3, 30) == 273 and seq(8, -1) == [7, 15, 23, 31] and R(8, -1, 25) == 199
assert R(7, 12, 69) == 495 <= 500 < R(7, 12, 70) == 502 and R(5, 8, 58) == 298 <= 300 < R(5, 8, 59) == 303
assert R(7, 3, 4) == 31 and R(7, 3, 10) == 73 and R(4, 2, 5) == 22 and R(4, 2, 9) == 38 and R(9, 0, 6) == R(4, 30, 6) and R(9, 0, 7) > R(4, 30, 7) and R(5, 0, 15) == R(2, 45, 15)
assert seq(2, -1) == [1, 3, 5, 7] and R(2, -1, 50) == 99 and seq(3, 1) == [4, 7, 10, 13] and R(3, 1, 40) == 121
assert R(5, -2, 30) == 148 and seq(3, 4) == [7, 10, 13, 16] and R(4, 9, 25) == 109 and seq(8, 1) == [9, 17, 25, 33]

Ld = {
 "id": "U1-L4", "unit": "Year 8 · Sequences", "title": "Position-to-term rules",
 "objectives": [
  {"n": "1", "short": "Using rules", "head": "Using position-to-term rules",
   "text": "I can use a position-to-term rule such as 4n + 3 to work out any term, and to decide whether a number is in the sequence.",
   "pos": "Be able to use position-to-term rules to work out terms in linear sequences", "cycle": "Part 1"},
  {"n": "2", "short": "Finding the rule", "head": "Finding the rule",
   "text": "I can find the position-to-term rule of a linear sequence, check a rule, and reason with rules.",
   "pos": "Be able to identify a position-to-term rule given a linear sequence; experience generalising through use of tracking calculations; experience reasoning with linear sequences", "cycle": "Part 2"}],
 "timing": TIMING("using position-to-term rules", "finding the rule"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Substitution", "remind": "3n means 3 × n. Put the number in for n.", "eg": "n = 5: 3n + 2 = 17"},
  {"title": "Differences", "remind": "Subtract each term from the next.", "eg": "7, 11, 15: +4"},
  {"title": "Tracking calculations", "remind": "First term + (position − 1) × difference.", "eg": "20 + 9 × 3 = 47"}],
 "explore": {"title": "rule machine",
  "intro": "A guided investigation, then free play. Drag the two sliders to build a rule: the number multiplying n, and the number added. The bars show the terms it makes.",
  "prompts": ["What does the number multiplying n do to the bars?", "What does the number added do?", "How can you find the rule from the bars of a sequence?", "Why is the number added not usually the first term?"]},
 "keywords": [KW["position-to-term rule"], KW["position"], KW["term"], KW["constant difference"], KW["generalise"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L3 Generalising linear sequences", "q": "Use a tracking calculation to find the 10th term of 6, 11, 16, 21, …", "a": "6 + 9 × 5 = 51"},
  {"tag": "LAST WEEK · Y7 U17 L8 Percentage increase and decrease", "q": "Increase 80 by 15%.", "a": "92"},
  {"tag": "LAST MONTH · Y7 U16 L4 Rule of four", "q": "3 pens cost £4.50. How much do 5 pens cost?", "a": "£7.50"},
  {"tag": "LAST YEAR · Y7 U1 L4 Multiplying and dividing by 10 and 100", "q": "Work out 3.7 × 100.", "a": "370"}],
 "cycles": [
  {"short": "Using rules", "title": "Using position-to-term rules", "los": "Objective 1", "sectionAnim": "rule",
   "concept": {"title": "The rule turns a position into a term",
    "points": ["A position-to-term rule tells you any term straight from its position. n stands for the position.",
               "4n + 3 means: multiply the position by 4, then add 3.",
               "Position 1: 4 × 1 + 3 = 7. Position 2: 11. Position 50: 4 × 50 + 3 = 203."],
    "key": "4n + 3: position × 4, then + 3",
    "graph": S([7, 11, 15, 19], pos=True),
    "notes": "4n means 4 × n: with n = 5 it is 20, not 45."},
   "pairs": [
    {"change": "making terms.",
     "method": {"title": "Making terms from a rule", "steps": [["Put the position in for n.", "n = 1"], ["Multiply, then add or subtract.", "4 × 1 + 3 = 7"], ["Repeat for each position.", "7, 11, 15, 19"]]},
     "ido": {"q": "Write the first four terms of the sequence with rule 4n + 3.", "steps": ["n = 1: 4 × 1 + 3 = 7", "n = 2: 11, n = 3: 15", "7, 11, 15, 19"], "graph": S([7, 11, 15, 19], pos=True)},
     "wedo": {"q": "Write the first four terms of the sequence with rule 6n − 2.", "steps": ["n = 1: 6 − 2 = 4", "n = 2: 10, n = 3: 16", "4, 10, 16, 22"]}},
    {"change": "a term far along.",
     "method": {"title": "Any term", "steps": [["The position is n.", "50th: n = 50"], ["Multiply.", "4 × 50 = 200"], ["Add or subtract.", "200 + 3 = 203"]]},
     "ido": {"q": "Find the 50th term of 4n + 3.", "steps": ["n = 50", "4 × 50 = 200", "203"]},
     "wedo": {"q": "Find the 100th term of 7n − 5.", "steps": ["n = 100", "700", "695"]}},
    {"change": "is it in the sequence?",
     "method": {"title": "Is it in the sequence?", "steps": [["Undo the add or subtract.", "83 − 3 = 80"], ["Undo the multiply.", "80 ÷ 4 = 20"], ["A whole number: yes, that position.", "the 20th term"]]},
     "ido": {"q": "Is 83 in the sequence 4n + 3? If so, which term is it?", "steps": ["83 − 3 = 80", "80 ÷ 4 = 20", "Yes, the 20th term"]},
     "wedo": {"q": "Is 100 in the sequence 3n + 2? If so, which term is it?", "steps": ["100 − 2 = 98", "98 ÷ 3 = 32.6…", "Not whole: no"]}}],
   "cloze": {"text": "In the {position-to-term} rule 5n + 2, n stands for the {position}. Multiply it by 5, then add 2: the 10th term is {52}.",
             "extra": ["difference", "term-to-term", "27"]},
   "mcqs": [
    {"q": "What is the 10th term of 3n + 4?", "opts": ["34", "314", "70", "17"], "ans": "A",
     "why": ["✓ 3 × 10 + 4", "3n means 3 × n, not 3 written next to 10", "Added before multiplying: (3 + 4) × 10", "3 + 10 + 4: 3n means multiply"], "notes": ""},
    {"q": "Which term of 5n + 1 is 76?", "opts": ["The 15th", "The 381st", "The 14th", "The 16th"], "ans": "A",
     "why": ["✓ 76 − 1 = 75, 75 ÷ 5 = 15", "Put 76 in as the position", "5 × 14 + 1 = 71", "5 × 16 + 1 = 81"], "notes": ""}],
   "miscons": [
    {"who": "Omar", "task": "Find the 4th term of 3n + 2.",
     "lines": ["3n with n = 4 is 34", "34 + 2 = 36"], "wrong": 0,
     "why": "3n means 3 × n, not 3 and n side by side. 3 × 4 = 12, so the 4th term is 14.",
     "fix": ["3 × 4 = 12", "12 + 2 = 14"],
     "graph": S([5, 8, 11, 14], pos=True), "notes": "Check with the sequence: 5, 8, 11, 14. The 4th term is 14."}],
   "activity": {"title": "Using position-to-term rules", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The rule is 3n + 2. Work out 3 × 5 + 2 to find the 5th term.", "a": "17"},
       {"q": "Use the diagram. The rule is 3n + 2. What is the 10th term?", "a": "32"},
       {"q": "Use the diagram. The rule is 3n + 2. Which position is 29?", "a": "9"}],
     "yellow": [
       {"q": "Write the first three terms of the sequence 5n − 3.", "a": "2, 7, 12"},
       {"q": "Find the 40th term of 8n + 5.", "a": "325"},
       {"q": "Is 150 in the sequence 7n + 3? If so, which term is it?", "a": "Yes: 150 − 3 = 147 = 7 × 21, the 21st"}],
     "red": [
       {"q": "Which is the first term of 6n + 5 that is greater than 200? Give its position and the term.", "a": "33rd: 203"},
       {"q": "Two sequences have rules 5n + 2 and 3n + 20. Which position gives the same term in both? What is the term?", "a": "9th: 47"},
       {"q": "Leah says the sequence 4n + 1 contains only odd numbers. Is she right?", "a": "Yes: 4n is even, so 4n + 1 is odd"}]},
    "graph": {"tier": "green", **S([5, 8, 11, 14], pos=True)}},
   "hinge": {"q": "What is the 20th term of 6n − 4?", "opts": ["116", "120", "616", "40"], "ans": "A", "fs": "30",
    "why": ["✓ 6 × 20 − 4", "Forgot to subtract 4", "6n is 6 × n, not 6 written before 20", "Subtracted before multiplying"], "notes": ""}},
  {"short": "Finding the rule", "title": "Finding the rule", "los": "Objective 2", "sectionAnim": "find",
   "concept": {"title": "Difference × n, then adjust",
    "points": ["The difference is the number multiplying n. Up by 4 each time: the rule starts 4n.",
               "Compare with 4n: 4, 8, 12, 16. The sequence 7, 11, 15, 19 is 3 more each time, so the rule is 4n + 3.",
               "Shortcut: the number added is the zero term, the term before the 1st: 7 − 4 = 3."],
    "key": "Rule = difference × n + zero term",
    "graph": S([7, 11, 15, 19], pos=True),
    "notes": "The number added is not the first term: 4n + 7 would start at 11."},
   "pairs": [
    {"change": "compare with the times table.",
     "method": {"title": "Compare with the times table", "steps": [["The difference gives the multiplier.", "+4: 4n"], ["Compare with 4n.", "4, 8, 12, 16"], ["How much more or less?", "+3: 4n + 3"]]},
     "ido": {"q": "Find the rule for 7, 11, 15, 19, …", "steps": ["+4: 4n", "4, 8, 12, 16", "3 more: 4n + 3"], "graph": S([7, 11, 15, 19], pos=True)},
     "wedo": {"q": "Find the rule for 5, 11, 17, 23, …", "steps": ["+6: 6n", "6, 12, 18, 24", "1 less: 6n − 1"], "graph": S([5, 11, 17, 23], pos=True)}},
    {"change": "the zero term.",
     "method": {"title": "The zero term", "steps": [["The difference gives the multiplier.", "+3: 3n"], ["Go back one step from the 1st term.", "0th term: 20 − 3 = 17"], ["That is the number added.", "3n + 17"]]},
     "ido": {"q": "Find the rule for 20, 23, 26, 29, …", "steps": ["+3: 3n", "20 − 3 = 17", "3n + 17"], "graph": S([20, 23, 26, 29], pos=True)},
     "wedo": {"q": "Find the rule for 15, 24, 33, 42, …", "steps": ["+9: 9n", "15 − 9 = 6", "9n + 6"], "graph": S([15, 24, 33, 42], pos=True)}},
    {"change": "checking a rule.",
     "method": {"title": "Checking a rule", "steps": [["Does the multiplier match the difference?", "+5 and 5n ✓"], ["Does n = 1 give the 1st term?", "5 × 1 + 2 = 7 ✓"], ["Both: the rule is right.", "yes"]]},
     "ido": {"q": "Is 5n + 2 the rule for 7, 12, 17, 22, …?", "steps": ["+5 and 5n ✓", "5 + 2 = 7 ✓", "Yes"]},
     "wedo": {"q": "Is 3n + 4 the rule for 4, 7, 10, 13, …?", "steps": ["+3 and 3n ✓", "3 + 4 = 7, not 4 ✗", "No: 3n + 1"]}}],
   "cloze": {"text": "In the rule for a linear sequence, the number multiplying n is the {difference}. The number added is the {zero} term, the term before the first. For 9, 14, 19, … the rule is 5n + {4}.",
             "extra": ["first", "position", "9"]},
   "mcqs": [
    {"q": "Which rule gives 5, 9, 13, 17, …?", "opts": ["4n + 1", "5n + 4", "n + 4", "4n + 5"], "ans": "A",
     "why": ["✓ +4, and the zero term is 1", "5 is the first term, not the difference", "+4 each time needs 4n", "Added the first term instead of the zero term"], "notes": ""},
    {"q": "The rule for a sequence is 3n + 10. What is the difference between its terms?", "opts": ["3", "10", "13", "30"], "ans": "A",
     "why": ["✓ The number multiplying n", "10 is the zero term", "13 is the first term", "3 × 10 means nothing here"], "notes": ""}],
   "miscons": [
    {"who": "Ruby", "task": "Find the rule for 8, 13, 18, 23, …",
     "lines": ["the difference is 5, so 5n", "the first term is 8, so 5n + 8"], "wrong": 1,
     "why": "5n already gives 5 for the 1st term, so only 3 more is needed: 5n + 3. Check: 5 × 1 + 8 = 13, not 8.",
     "fix": ["5 × 1 = 5, and 8 − 5 = 3", "5n + 3"],
     "graph": S([8, 13, 18, 23], pos=True), "notes": "Always check the rule with n = 1."}],
   "activity": {"title": "Finding the rule", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the difference? That is the number multiplying n.", "a": "4"},
       {"q": "Use the diagram. The rule is 4n + □. What goes in the box?", "a": "2"},
       {"q": "Use the diagram. Use the rule to find the 25th term.", "a": "4 × 25 + 2 = 102"}],
     "yellow": [
       {"q": "Find the rule for 9, 16, 23, 30, …: □n + □.", "a": "7n + 2"},
       {"q": "Find the rule for 3, 11, 19, 27, …: 8n − □.", "a": "8n − 5"},
       {"q": "Find the rule for 25, 31, 37, 43, …, then find its 50th term.", "a": "6n + 19; 319"}],
     "red": [
       {"q": "Is 4n + 5 the rule for 5, 9, 13, 17, …? If not, what should be added instead of 5?", "a": "No: 4n + 1"},
       {"q": "A linear sequence has 3rd term 20 and 7th term 40. Find its rule: □n + □.", "a": "5n + 5"},
       {"q": "Sequence A is 3n + 40 and sequence B is 7n. From which position is B's term bigger than A's?", "a": "The 11th"}]},
    "graph": {"tier": "green", **S([6, 10, 14, 18], pos=True)}},
   "problem": {"title": "Choosing a gym",
    "context": "Gym A charges £20 to join, then £15 a month, so its total cost after n months is 15n + 20. Gym B has no joining fee and charges £19 a month: 19n.",
    "question": "(a) How much has Gym A cost after 12 months? (b) After how many months have both gyms cost the same? (c) From which month is Gym A cheaper overall?",
    "think": ["Put n = 12 into 15n + 20.", "Gym B catches up £4 a month on the £20 head start.", "After they are equal, A pulls ahead."],
    "graph": S([35, 50, 65, 80], pos=True),
    "answer": ["(a) 15 × 12 + 20 = £200.", "(b) 20 ÷ 4 = 5 months (both £95).", "(c) From month 6: A £110, B £114."],
    "notes": "The graph shows Gym A's totals: 35, 50, 65, 80, … Both are linear; B goes up faster but starts lower."},
   "hinge": {"q": "Which rule gives 11, 17, 23, 29, …?", "opts": ["6n + 5", "6n + 11", "11n + 6", "5n + 6"], "ans": "A", "fs": "30",
    "why": ["✓ +6, zero term 11 − 6 = 5", "Added the first term", "The multiplier and the number added are swapped", "The difference is 6, not 5"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. The rule is 5n + 1. Find the 6th term.", "31",
        ["n = 6", "5 × 6 = 30", "+ 1 = 31"],
        tw("Use the diagram. The rule is 3n + 2. Find the 7th term.", "23", ["n = 7", "21", "23"], S([5, 8, 11, 14], pos=True)), S([6, 11, 16, 21], pos=True)),
   item("LO1", "Write the first four terms of 2n + 7.", "9, 11, 13, 15",
        ["n = 1: 2 + 7 = 9", "n = 2: 11", "9, 11, 13, 15"],
        tw("Write the first four terms of 3n − 1.", "2, 5, 8, 11", ["3 − 1 = 2", "5", "2, 5, 8, 11"])),
   item("LO1", "Find the 100th term of 4n − 3.", "397",
        ["n = 100", "400", "397"],
        tw("Find the 100th term of 9n + 2.", "902", ["900", "+ 2", "902"])),
   item("LO2", "Find the rule for 4, 6, 8, 10, …", "2n + 2",
        ["+2: 2n", "2, 4, 6, 8: 2 more", "2n + 2"],
        tw("Find the rule for 10, 20, 30, 40, …", "10n", ["+10: 10n", "Zero term 0", "10n"])),
   item("LO2", "Find the rule for 6, 11, 16, 21, …", "5n + 1",
        ["+5: 5n", "6 − 5 = 1", "5n + 1"],
        tw("Find the rule for 2, 9, 16, 23, …", "7n − 5", ["+7: 7n", "2 − 7 = −5", "7n − 5"]))],
  "silver": [
   item("LO1", "Which term of 6n + 7 is 97?", "The 15th",
        ["97 − 7 = 90", "90 ÷ 6 = 15", "15th"],
        tw("Which term of 9n − 4 is 167?", "The 19th", ["167 + 4 = 171", "171 ÷ 9 = 19", "19th"])),
   item("LO1", "Is 200 in the sequence 3n + 5?", "Yes: the 65th term",
        ["200 − 5 = 195", "195 ÷ 3 = 65", "Yes, 65th"],
        tw("Is 300 in the sequence 7n + 2?", "No: 298 ÷ 7 isn't whole", ["298", "298 ÷ 7 = 42.5…", "No"])),
   item("LO2", "Find the rule for 30, 33, 36, 39, …", "3n + 27",
        ["+3: 3n", "30 − 3 = 27", "3n + 27"],
        tw("Find the rule for 50, 58, 66, 74, …", "8n + 42", ["8n", "50 − 8 = 42", "8n + 42"])),
   item("LO2", "Is 6n − 1 the rule for 5, 11, 17, 23, …? Explain.", "Yes: the difference is 6 and 6 × 1 − 1 = 5",
        ["+6 and 6n ✓", "6 − 1 = 5 ✓", "Yes"],
        tw("Is 4n + 2 the rule for 2, 6, 10, 14, …? Explain.", "No: 4 × 1 + 2 = 6, not 2. It is 4n − 2.", ["+4 ✓", "6 ≠ 2 ✗", "4n − 2"])),
   item("LO2", "Find the rule for 12, 21, 30, 39, …, then find its 30th term.", "9n + 3; 273",
        ["+9: 9n", "12 − 9 = 3", "9 × 30 + 3 = 273"],
        tw("Find the rule for 7, 15, 23, 31, …, then find its 25th term.", "8n − 1; 199", ["8n", "− 1", "199"]))],
  "gold": [
   item("LO1", "Which is the first term of 7n + 12 that is greater than 500?", "502 (the 70th)",
        ["7n + 12 > 500: 7n > 488", "488 ÷ 7 = 69.7…", "n = 70: 502"],
        tw("Which is the first term of 5n + 8 that is greater than 300?", "303 (the 59th)", ["5n > 292", "58.4", "n = 59: 303"])),
   item("LO1", "Explain why 5n + 3 never gives a multiple of 5.", "5n is always a multiple of 5, so 5n + 3 is always 3 more than one.",
        ["5n: a multiple of 5", "+ 3", "Always 3 more than a multiple"],
        tw("Explain why 2n + 1 is always odd.", "2n is even, and one more than an even number is odd.", ["2n even", "+ 1", "Odd"])),
   item("LO2", "A linear sequence has 4th term 31 and 10th term 73. Find its rule.", "7n + 3",
        ["73 − 31 = 42 over 6 jumps: +7", "7n: 4th would be 28", "31 − 28 = 3: 7n + 3"],
        tw("A linear sequence has 5th term 22 and 9th term 38. Find its rule.", "4n + 2", ["16 over 4: +4", "4 × 5 = 20", "4n + 2"])),
   item("LO2", "Sequence A is 4n + 30 and sequence B is 9n. From which position is B's term bigger than A's?", "The 7th",
        ["B gains 5 each time", "30 ÷ 5 = 6: equal at n = 6", "Bigger from n = 7"],
        tw("Sequence A is 2n + 45 and sequence B is 5n. From which position is B bigger?", "The 16th", ["Gains 3", "45 ÷ 3 = 15", "16th"])),
   item("LO2", "Find the rule for the odd numbers 1, 3, 5, 7, … and use it to find the 50th odd number.", "2n − 1; 99",
        ["+2: 2n", "1 − 2 = −1", "2 × 50 − 1 = 99"],
        tw("Find the rule for 4, 7, 10, 13, … and use it to find the 40th term.", "3n + 1; 121", ["3n", "+ 1", "121"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Find the 30th term of 5n − 2.", "a": "148"},
           {"q": "Find the rule for 7, 10, 13, 16, …", "a": "3n + 4"}],
 "exitB": [{"q": "Find the 25th term of 4n + 9.", "a": "109"},
           {"q": "Find the rule for 9, 17, 25, 33, …", "a": "8n + 1"}],
 "plenary": {"q": "How does the difference help you find the rule? Why isn't the number added just the first term?",
   "follow": "Next lesson: number grid sequences that go down.",
   "graph": S([7, 11, 15, 19], pos=True),
   "notes": "The difference is the multiplier. n = 1 already gives one lot of the difference, so the number added is the first term minus the difference: the zero term."},
}
save(Ld, "u1-l4")
