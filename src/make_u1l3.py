# Builds u1-l3.json: Year 8 Unit 1 Lesson 3, Generalising linear sequences
# L.O.1 a sequence is linear when the difference between terms is constant; number grid columns are linear; missing terms
# L.O.2 a tracking calculation for any linear sequence: first term + (position − 1) × difference; use it for any term, and work back to a position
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
def G(cols, rows=5, start=1, hl=(), **o): return {"ngrid": dict({"cols": cols, "rows": rows, "start": start, "hl": list(hl)}, **o)}
def S(terms, **o): return {"seq": dict({"terms": list(terms), "diff": True}, **o)}
T = lambda a, d, n: a + (n - 1) * d                                   # tracking calculation: first term + (position − 1) × difference
lin = lambda s: len({s[i + 1] - s[i] for i in range(len(s) - 1)}) == 1
# every number used below, checked
assert 7 * 5 + 2 == 37 and 48 * 150 // 100 == 72 and 12 * 5 // 3 == 20
assert lin([4, 9, 14, 19]) and not lin([3, 6, 10, 15]) and [T(3, 7, n) for n in (1, 2, 3, 4)] == [3, 10, 17, 24] and [T(2, 9, n) for n in (1, 2, 3, 4)] == [2, 11, 20, 29]
assert (17 - 5) // 2 == 6 and [5, 11, 17, 23] == [T(5, 6, n) for n in (1, 2, 3, 4)] and (19 - 4) // 3 == 5 and [T(4, 5, n) for n in (1, 2, 3, 4)] == [4, 9, 14, 19]
assert lin([7, 11, 15, 19]) and not lin([1, 2, 4, 8]) and not lin([1, 4, 9, 16]) and not lin([2, 5, 9, 14]) and (20 - 6) // 2 == 7 and 6 + 7 == 13
assert [T(5, 4, n) for n in range(1, 7)] == [5, 9, 13, 17, 21, 25] and not lin([3, 8, 14, 21]) and 21 + 8 == 29
assert [T(5, 6, n) for n in (1, 2, 3, 4)] == [5, 11, 17, 23] and [T(7, 6, n) for n in (1, 2, 3, 4)] == [7, 13, 19, 25]
assert (26 - 11) // 3 == 5 and 11 - 5 == 6 and 20 == 3 * 6 + 2 and (58 - 4) // 9 == 6
assert T(20, 3, 10) == 47 and T(15, 4, 12) == 59 and (80 - 20) // 3 == 20 and T(20, 3, 21) == 80 and (99 - 15) // 4 == 21 and T(15, 4, 22) == 99
assert T(8, 5, 15) == 8 + 14 * 5 and [T(6, 4, n) for n in (1, 2, 3, 4)] == [6, 10, 14, 18] and T(11, 4, 20) == 87 and 11 + 20 * 4 == 91
assert T(7, 5, 6) == 32 and T(7, 5, 20) == 102 and T(25, 6, 30) == 199 and (140 - 14) // 7 == 18 and T(14, 7, 19) == 140
assert T(30, 9, 100) == 921 and (250 - 13) % 6 and all(T(4, 5, n) == 5 * n - 1 for n in range(1, 100))
assert T(80, 6, 10) == 134 and T(80, 6, 25) == 224 and T(80, 6, 20) == 194 <= 195 < T(80, 6, 21)
assert T(9, 7, 12) == 86 and (18 - 6) // 3 == 4 and [T(6, 4, n) for n in (1, 2, 3, 4)] == [6, 10, 14, 18]
assert lin([6, 13, 20, 27]) and lin([4, 10, 16, 22]) and T(12, 9, 5) == 48 and T(12, 9, 6) == 57 and T(8, 11, 5) == 52 and T(8, 11, 6) == 63
assert T(4, 5, 10) == 49 and T(7, 3, 10) == 34 and (24 - 3) // 3 == 7 and [T(3, 7, n) for n in (1, 2, 3, 4)] == [3, 10, 17, 24] and [T(5, 8, n) for n in (1, 2, 3, 4)] == [5, 13, 21, 29]
assert [T(7, 9, n) for n in (1, 2, 3, 4)] == [7, 16, 25, 34] and [T(3, 8, n) for n in (1, 2, 3, 4)] == [3, 11, 19, 27] and T(22, 4, 40) == 178 and T(13, 3, 50) == 160
assert T(11, 6, 20) == 125 and T(9, 5, 21) == 109 and (100 - 6) % 7 and T(4, 6, 17) == 100
assert (41 - 17) // 4 == 6 and 17 - 2 * 6 == 5 and T(5, 6, 3) == 17 and T(5, 6, 7) == 41 and (65 - 30) // 5 == 7 and T(9, 7, 4) == 30 and T(9, 7, 9) == 65
assert 31 == 5 * 6 + 1 and T(100, 7, 59) == 506 and T(100, 7, 58) == 499 and T(50, 6, 43) == 302 and T(50, 6, 42) == 296
assert T(5, 4, 19) == T(41, 2, 19) == 77 and T(3, 5, 13) == T(27, 3, 13) == 63
assert [a + b for a, b in zip([3, 7, 11], [2, 4, 6])] == [5, 11, 17] and [a + b for a, b in zip([1, 6, 11], [10, 11, 12])] == [11, 17, 23]
assert not lin([9, 14, 20, 27]) and T(18, 4, 25) == 114 and (25 - 4) // 3 == 7 and [T(4, 7, n) for n in (1, 2, 3, 4)] == [4, 11, 18, 25] and T(12, 5, 30) == 157

Ld = {
 "id": "U1-L3", "unit": "Year 8 · Sequences", "title": "Generalising linear sequences",
 "objectives": [
  {"n": "1", "short": "Linear sequences", "head": "Linear sequences",
   "text": "I can decide whether a sequence is linear by looking at the differences, explain why number grid columns are linear, and find missing terms.",
   "pos": "Understand linear sequences as defined by constant difference between terms; understand sequences falling in number grid columns are linear", "cycle": "Part 1"},
  {"n": "2", "short": "Tracking any linear sequence", "head": "Tracking any linear sequence",
   "text": "I can write a tracking calculation for any linear sequence, and use it to find any term or which position a number is in.",
   "pos": "Be able to use tracking calculations to work out terms in linear sequences; be able to write tracking calculations given linear sequences; experience representing sequences as tracking calculations", "cycle": "Part 2"}],
 "timing": TIMING("linear sequences", "tracking any linear sequence"), "pace": PACE,
 "resources": "Mini whiteboards. Squared paper for drawing the sequence bars. Exit ticket B slips.",
 "prereq": [
  {"title": "Differences", "remind": "Subtract each term from the next one.", "eg": "7, 11, 15: 11 − 7 = 4"},
  {"title": "Number grid columns", "remind": "Going down one row adds the number of columns.", "eg": "6 columns: 5, 11, 17"},
  {"title": "Tracking calculations", "remind": "A calculation that shows how a number is made, not just the answer.", "eg": "7 × 5 + 2 = 37"}],
 "explore": {"title": "sequence bars",
  "intro": "A guided investigation, then free play. Each bar is a term. Drag the first bar to change the first term, the second bar to change the difference, or any other bar to change just that term.",
  "prompts": ["What do the differences tell you about whether a sequence is linear?", "Why is every column of a number grid linear?", "How many jumps of the difference does it take to reach the 10th term?", "How could you write the term in any position n?"]},
 "keywords": [KW["linear sequence"], KW["constant difference"], KW["non-linear"], KW["tracking calculation"], KW["generalise"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L2 Tracking calculations", "q": "A 7-column grid starts at 1. Write the tracking calculation for the number in row 6, column 2, and work it out.", "a": "7 × 5 + 2 = 37"},
  {"tag": "LAST WEEK · Y7 U17 L7 Percentages greater than 100%", "q": "Work out 150% of 48.", "a": "72"},
  {"tag": "LAST MONTH · Y7 U16 L3 Equivalent ratios", "q": "Fill in the gap: 3 : 5 = 12 : □", "a": "20"},
  {"tag": "LAST YEAR · Y7 U1 L3 Base 10 – decimals", "q": "Write 3 + 0.4 + 0.07 as one number.", "a": "3.47"}],
 "cycles": [
  {"short": "Linear sequences", "title": "Linear sequences", "los": "Objective 1", "sectionAnim": "lin",
   "concept": {"title": "Linear means the same difference every time",
    "points": ["Find the differences: subtract each term from the next.",
               "If the difference is always the same, the sequence is linear. 5, 9, 13, 17 goes up by 4 each time: linear.",
               "If the differences change, it is non-linear: 1, 4, 9, 16 goes up by 3, then 5, then 7.",
               "Every column of a number grid is linear: going down a row always adds the number of columns."],
    "key": "Linear: a constant difference between terms",
    "graph": S([5, 9, 13, 17]),
    "notes": "Going up every time isn't enough: 2, 4, 8, 16 goes up every time but is non-linear."},
   "pairs": [
    {"change": "is it linear?",
     "method": {"title": "Is it linear?", "steps": [["Find each difference.", "+5, +5, +5"], ["Are they all the same?", "yes"], ["Same: linear. Different: non-linear.", "linear, difference 5"]]},
     "ido": {"q": "Is 4, 9, 14, 19, … linear?", "steps": ["+5, +5, +5", "All the same", "Linear, difference 5"], "graph": S([4, 9, 14, 19])},
     "wedo": {"q": "Is 3, 6, 10, 15, … linear?", "steps": ["+3, +4, +5", "Not the same", "Non-linear"], "graph": S([3, 6, 10, 15])}},
    {"change": "a number grid column.",
     "method": {"title": "Grid columns are linear", "steps": [["Write the column's terms.", "3, 10, 17, 24"], ["Going down a row adds the columns.", "+7 every time"], ["So the difference is constant.", "linear, difference 7"]]},
     "ido": {"q": "A 7-column grid starts at 1. Write the first four terms of the column that starts with 3. Is it linear?", "steps": ["3, 10, 17, 24", "+7 every row", "Linear, difference 7"], "graph": G(7, rows=4, hl=[2])},
     "wedo": {"q": "A 9-column grid starts at 1. Write the first four terms of the column that starts with 2. Is it linear?", "steps": ["2, 11, 20, 29", "+9 every row", "Linear, difference 9"]}},
    {"change": "missing terms.",
     "method": {"title": "Missing terms", "steps": [["Find the change between the terms you know.", "17 − 5 = 12"], ["Divide by the number of jumps.", "2 jumps: 12 ÷ 2 = 6"], ["Add the difference to fill the gaps.", "5, 11, 17, 23"]]},
     "ido": {"q": "Fill in the gaps in the linear sequence 5, □, 17, □.", "steps": ["17 − 5 = 12", "2 jumps: + 6", "5, 11, 17, 23"]},
     "wedo": {"q": "Fill in the gaps in the linear sequence 4, □, □, 19.", "steps": ["19 − 4 = 15", "3 jumps: + 5", "4, 9, 14, 19"]}}],
   "cloze": {"text": "A sequence is {linear} when the {difference} between terms is always the same. Every column of a number grid is linear: its difference is the number of {columns}.",
             "extra": ["rows", "position", "multiple"]},
   "mcqs": [
    {"q": "Which sequence is linear?", "opts": ["7, 11, 15, 19", "1, 2, 4, 8", "1, 4, 9, 16", "2, 5, 9, 14"], "ans": "A",
     "why": ["✓ +4 every time", "+1, +2, +4: it doubles", "+3, +5, +7: square numbers", "+3, +4, +5: the difference grows"], "notes": ""},
    {"q": "In a linear sequence the 1st term is 6 and the 3rd term is 20. What is the 2nd term?", "opts": ["13", "14", "7", "26"], "ans": "A",
     "why": ["✓ 20 − 6 = 14 over 2 jumps: +7", "14 is the change over two jumps, not a term", "7 is the difference, not the term", "26 is the 4th term"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "Is 2, 4, 8, 16, … linear?",
     "lines": ["the differences are +2, +4, +8", "it goes up every time, so it is linear"], "wrong": 1,
     "why": "Going up every time isn't enough. Linear needs the same difference every time, and +2, +4, +8 keep changing: it is non-linear.",
     "fix": ["+2, +4, +8 are not the same", "non-linear"],
     "graph": S([2, 4, 8, 16]), "notes": "Ask: would 2, 4, 8, 16 fit in one column of a number grid?"}],
   "activity": {"title": "Linear sequences", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the difference between the terms?", "a": "4"},
       {"q": "Use the diagram. Is the sequence linear?", "a": "Yes"},
       {"q": "Use the diagram. Write the next two terms.", "a": "21, 25"}],
     "yellow": [
       {"q": "Is 3, 8, 14, 21, … linear? If the pattern of differences carries on, what is the next term?", "a": "No (+5, +6, +7); 29"},
       {"q": "A 6-column grid starts at 1. What is the difference down the column that starts with 5? What is its 4th term?", "a": "6; 23"},
       {"q": "Fill in the gaps in the linear sequence 7, □, 19, □.", "a": "13, 25"}],
     "red": [
       {"q": "The 2nd term of a linear sequence is 11 and the 5th term is 26. What is the 1st term?", "a": "6 (difference 5)"},
       {"q": "Is 20, 23, 26, 29, … part of a column of a 3-column grid starting at 1? Which row is 20 in?", "a": "Yes: 20 = 3 × 6 + 2, row 7"},
       {"q": "A linear sequence has 1st term 4 and 10th term 58. What is the difference?", "a": "6"}]},
    "graph": {"tier": "green", **S([5, 9, 13, 17])}},
   "hinge": {"q": "A linear sequence starts 6, □, □, 18. What are the missing terms?", "opts": ["10, 14", "12, 15", "8, 10", "9, 12"], "ans": "A", "fs": "30",
    "why": ["✓ 18 − 6 = 12 over 3 jumps: +4", "+6 then +3: not the same difference", "+2 each time, then a jump of 8 to 18", "+3 each time, then a jump of 6 to 18"], "notes": ""}},
  {"short": "Tracking any linear sequence", "title": "Tracking any linear sequence", "los": "Objective 2", "sectionAnim": "jumps",
   "concept": {"title": "Start at the first term, then jump",
    "points": ["To reach the term in position n, start at the first term and make n − 1 jumps of the difference.",
               "The 10th term of 20, 23, 26, 29, … is 9 jumps of 3 after 20: 20 + 9 × 3 = 47.",
               "For any position: first term + (position − 1) × difference. That is a tracking calculation for the whole sequence."],
    "key": "Term = first term + (position − 1) × difference",
    "graph": S([20, 23, 26, 29], pos=True),
    "notes": "The 1st term needs no jumps, so the 10th term needs 9, not 10."},
   "pairs": [
    {"change": "counting the jumps.",
     "method": {"title": "Count the jumps", "steps": [["Find the difference.", "+3"], ["Jumps to reach the term: position − 1.", "10th term: 9 jumps"], ["First term + jumps × difference.", "20 + 9 × 3 = 47"]]},
     "ido": {"q": "Find the 10th term of 20, 23, 26, 29, …", "steps": ["+3", "9 jumps", "20 + 9 × 3 = 47"], "graph": S([20, 23, 26, 29], pos=True)},
     "wedo": {"q": "Find the 12th term of 15, 19, 23, 27, …", "steps": ["+4", "11 jumps", "15 + 11 × 4 = 59"], "graph": S([15, 19, 23, 27], pos=True)}},
    {"change": "any position.",
     "method": {"title": "A tracking calculation for position n", "steps": [["Find the first term and the difference.", "20 and +3"], ["Position n needs n − 1 jumps.", "(n − 1) × 3"], ["Write it in one calculation.", "20 + (n − 1) × 3"]]},
     "ido": {"q": "Write the tracking calculation for the term in position n of 20, 23, 26, 29, …", "steps": ["20 and +3", "(n − 1) jumps", "20 + (n − 1) × 3"], "graph": S([20, 23, 26, 29], pos=True)},
     "wedo": {"q": "Write the tracking calculation for the term in position n of 9, 16, 23, 30, …", "steps": ["9 and +7", "(n − 1) jumps", "9 + (n − 1) × 7"], "graph": S([9, 16, 23, 30], pos=True)}},
    {"change": "working back to a position.",
     "method": {"title": "Which position?", "steps": [["Take away the first term.", "80 − 20 = 60"], ["Divide by the difference: that's the jumps.", "60 ÷ 3 = 20 jumps"], ["Add 1 for the first term.", "position 21"]]},
     "ido": {"q": "Which position in 20, 23, 26, 29, … is 80?", "steps": ["80 − 20 = 60", "60 ÷ 3 = 20 jumps", "Position 21"]},
     "wedo": {"q": "Which position in 15, 19, 23, 27, … is 99?", "steps": ["99 − 15 = 84", "84 ÷ 4 = 21 jumps", "Position 22"]}}],
   "cloze": {"text": "To reach the term in position n, start at the {first} term and make n − 1 {jumps} of the difference. So the 10th term of 20, 23, 26, … is 20 + {9} × 3.",
             "extra": ["10", "columns", "last"]},
   "mcqs": [
    {"q": "Which tracking calculation gives the 15th term of 8, 13, 18, 23, …?", "opts": ["8 + 14 × 5", "8 + 15 × 5", "5 + 14 × 8", "8 × 15 + 5"], "ans": "A",
     "why": ["✓ 14 jumps of 5 after the 1st term", "15 jumps would reach the 16th term", "The first term and the difference are swapped", "Multiplied the first term by the position"], "notes": ""},
    {"q": "A sequence has tracking calculation 6 + (n − 1) × 4. What are its first four terms?", "opts": ["6, 10, 14, 18", "4, 10, 16, 22", "10, 14, 18, 22", "6, 12, 18, 24"], "ans": "A",
     "why": ["✓ n = 1 gives 6, then +4 each time", "The first term and the difference are swapped", "Started with a jump: 10 is the 2nd term", "That goes up by 6, not 4"], "notes": ""}],
   "miscons": [
    {"who": "Zara", "task": "Find the 20th term of 11, 15, 19, 23, …",
     "lines": ["the difference is 4", "the 20th term is 11 + 20 × 4", "= 91"], "wrong": 1,
     "why": "From the 1st term to the 20th is only 19 jumps: the 1st term needs no jumps. 11 + 19 × 4 = 87.",
     "fix": ["19 jumps", "11 + 19 × 4 = 87"],
     "graph": S([11, 15, 19, 23], pos=True), "notes": "Check with the 2nd term: 11 + 2 × 4 = 19, which is the 3rd term."}],
   "activity": {"title": "Tracking any linear sequence", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many jumps of the difference take you from the 1st term to the 6th term?", "a": "5"},
       {"q": "Use the diagram. Complete the tracking calculation for the 6th term, 7 + □ × 5, and work it out.", "a": "7 + 5 × 5 = 32"},
       {"q": "Use the diagram. Find the 20th term.", "a": "7 + 19 × 5 = 102"}],
     "yellow": [
       {"q": "Write the tracking calculation for the term in position n of 12, 20, 28, 36, …: □ + (n − 1) × □.", "a": "12 + (n − 1) × 8"},
       {"q": "Use a tracking calculation to find the 30th term of 25, 31, 37, 43, …", "a": "25 + 29 × 6 = 199"},
       {"q": "Which position in 14, 21, 28, 35, … is 140?", "a": "126 ÷ 7 = 18 jumps: position 19"}],
     "red": [
       {"q": "A sequence has tracking calculation 30 + (n − 1) × 9. What are its 1st and 100th terms?", "a": "30 and 30 + 99 × 9 = 921"},
       {"q": "Is 250 in the sequence 13, 19, 25, 31, …?", "a": "No: 250 − 13 = 237, and 237 ÷ 6 isn't whole"},
       {"q": "For 4, 9, 14, 19, … Ali writes 4 + (n − 1) × 5. Ben writes 5 × n − 1. Do they always give the same term?", "a": "Yes: both give 4, 9, 14, … (4 = 5 − 1)"}]},
    "graph": {"tier": "green", **S([7, 12, 17, 22], pos=True)}},
   "problem": {"title": "Stacking chairs",
    "context": "One chair is 80 cm tall. Each extra chair on a stack adds 6 cm, so stacks of 1, 2, 3, 4 chairs are 80, 86, 92, 98 cm tall.",
    "question": "(a) How tall is a stack of 10 chairs? (b) Write a tracking calculation for a stack of n chairs, and use it for 25 chairs. (c) A doorway is 195 cm tall. What is the most chairs a stack can have and still fit through?",
    "think": ["The 1st chair is the first term.", "A stack of n chairs has n − 1 extra chairs.", "Find how many jumps of 6 fit between 80 and 195."],
    "graph": S([80, 86, 92, 98], pos=True),
    "answer": ["(a) 80 + 9 × 6 = 134 cm.", "(b) 80 + (n − 1) × 6; 25 chairs: 80 + 24 × 6 = 224 cm.", "(c) 195 − 80 = 115, and 115 ÷ 6 = 19 r 1: 19 extra chairs, so 20 chairs (194 cm)."],
    "notes": "(c) Rounding 19.2 up to 20 jumps would give 21 chairs at 200 cm: too tall."},
   "hinge": {"q": "Which tracking calculation gives the 12th term of 9, 16, 23, 30, …?", "opts": ["9 + 11 × 7", "9 + 12 × 7", "7 + 11 × 9", "7 × 12 + 9"], "ans": "A", "fs": "26",
    "why": ["✓ 11 jumps of 7 after the 1st term", "12 jumps reach the 13th term", "The first term and the difference are swapped", "Added the first term to 12 differences"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Is the sequence linear? What is the difference?", "Yes, +7",
        ["+7, +7, +7", "All the same", "Linear, difference 7"],
        tw("Use the diagram. Is the sequence linear? What is the difference?", "Yes, +6", ["+6, +6, +6", "Same", "Linear"], S([4, 10, 16, 22])), S([6, 13, 20, 27])),
   item("LO1", "Write the next two terms of the linear sequence 12, 21, 30, 39, …", "48, 57",
        ["+9", "39 + 9 = 48", "48 + 9 = 57"],
        tw("Write the next two terms of the linear sequence 8, 19, 30, 41, …", "52, 63", ["+11", "52", "63"])),
   item("LO1", "Is 1, 3, 6, 10, … linear? Explain.", "No: the differences +2, +3, +4 change",
        ["+2, +3, +4", "Not the same", "Non-linear"],
        tw("Is 5, 10, 20, 40, … linear? Explain.", "No: +5, +10, +20 change", ["+5, +10, +20", "Not the same", "Non-linear"])),
   item("LO2", "Find the 10th term of 4, 9, 14, 19, …", "4 + 9 × 5 = 49",
        ["+5", "9 jumps", "4 + 45 = 49"],
        tw("Find the 10th term of 7, 10, 13, 16, …", "7 + 9 × 3 = 34", ["+3", "9 jumps", "34"])),
   item("LO2", "Write the tracking calculation for the term in position n of 15, 17, 19, 21, …", "15 + (n − 1) × 2",
        ["First term 15", "+2", "15 + (n − 1) × 2"],
        tw("Write the tracking calculation for the term in position n of 30, 40, 50, 60, …", "30 + (n − 1) × 10", ["30", "+10", "30 + (n − 1) × 10"]))],
  "silver": [
   item("LO1", "Fill in the gaps in the linear sequence 3, □, □, 24.", "10, 17",
        ["24 − 3 = 21", "3 jumps: +7", "10, 17"],
        tw("Fill in the gaps in the linear sequence 5, □, □, 29.", "13, 21", ["24", "+8", "13, 21"])),
   item("LO1", "A 9-column grid starts at 1. Write the first four terms of the column that starts with 7. Explain why it is linear.", "7, 16, 25, 34: each row down adds 9",
        ["7, 16, 25, 34", "Down a row adds 9", "Constant difference: linear"],
        tw("An 8-column grid starts at 1. Write the first four terms of the column that starts with 3. Explain why it is linear.", "3, 11, 19, 27: each row adds 8", ["3, 11, 19, 27", "+8", "Linear"])),
   item("LO2", "Find the 40th term of 22, 26, 30, 34, …", "22 + 39 × 4 = 178",
        ["+4", "39 jumps", "22 + 156 = 178"],
        tw("Find the 50th term of 13, 16, 19, 22, …", "13 + 49 × 3 = 160", ["+3", "49 jumps", "160"])),
   item("LO2", "Which position in 11, 17, 23, 29, … is 125?", "The 20th",
        ["125 − 11 = 114", "114 ÷ 6 = 19 jumps", "Position 20"],
        tw("Which position in 9, 14, 19, 24, … is 109?", "The 21st", ["100", "20 jumps", "Position 21"])),
   item("LO2", "Is 100 in the sequence 6, 13, 20, 27, …?", "No: 94 ÷ 7 isn't whole",
        ["100 − 6 = 94", "94 ÷ 7 = 13.4…", "Not a whole number of jumps: no"],
        tw("Is 100 in the sequence 4, 10, 16, 22, …?", "Yes: 96 ÷ 6 = 16 jumps, the 17th term", ["96", "16 jumps", "Yes, 17th"]))],
  "gold": [
   item("LO1", "The 3rd term of a linear sequence is 17 and the 7th term is 41. Find the 1st term.", "5",
        ["41 − 17 = 24 over 4 jumps", "Difference 6", "17 − 2 × 6 = 5"],
        tw("The 4th term of a linear sequence is 30 and the 9th term is 65. Find the 1st term.", "9", ["35 over 5 jumps", "+7", "30 − 21 = 9"])),
   item("LO1", "Explain why 20, 23, 26, 29, … is part of a column of a 3-column grid starting at 1.", "20 = 3 × 6 + 2, so 20 is in column 2 (row 7), and each row down adds 3.",
        ["20 = 3 × 6 + 2", "Column 2, row 7", "Down a row adds 3"],
        tw("Explain why 31, 36, 41, … is part of a column of a 5-column grid starting at 1.", "31 = 5 × 6 + 1: column 1, and each row adds 5.", ["31 = 5 × 6 + 1", "Column 1", "+5 a row"])),
   item("LO2", "Find the first term of 100, 107, 114, 121, … that is greater than 500.", "506, the 59th term",
        ["500 − 100 = 400", "400 ÷ 7 = 57.1…: 58 jumps", "100 + 58 × 7 = 506"],
        tw("Find the first term of 50, 56, 62, … that is greater than 300.", "302, the 43rd term", ["250", "250 ÷ 6 = 41.6…: 42 jumps", "302"])),
   item("LO2", "Two sequences have tracking calculations 5 + (n − 1) × 4 and 41 + (n − 1) × 2. In which position are their terms equal?", "Position 19 (both 77)",
        ["The first gains 2 each jump", "It starts 36 behind: 18 jumps", "Position 19: 77"],
        tw("Two sequences have tracking calculations 3 + (n − 1) × 5 and 27 + (n − 1) × 3. In which position are their terms equal?", "Position 13 (both 63)", ["Gains 2 a jump", "24 behind: 12 jumps", "Position 13"])),
   item("LO1", "Add 3, 7, 11, … and 2, 4, 6, … term by term. Is the new sequence linear? Explain.", "Yes: 5, 11, 17, … goes up by 4 + 2 = 6 every time",
        ["5, 11, 17", "Each difference is 4 + 2", "Constant: linear"],
        tw("Add 1, 6, 11, … and 10, 11, 12, … term by term. Is the new sequence linear?", "Yes: 11, 17, 23, … (+6)", ["11, 17, 23", "5 + 1", "Linear"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Is 9, 14, 20, 27, … linear? Explain.", "a": "No: the differences +5, +6, +7 change"},
           {"q": "Use a tracking calculation to find the 25th term of 18, 22, 26, 30, …", "a": "18 + 24 × 4 = 114"}],
 "exitB": [{"q": "Fill in the gaps in the linear sequence 4, □, □, 25.", "a": "11, 18"},
           {"q": "Use a tracking calculation to find the 30th term of 12, 17, 22, 27, …", "a": "12 + 29 × 5 = 157"}],
 "plenary": {"q": "What makes a sequence linear? Why is the 20th term the first term plus 19 differences, not 20?",
   "follow": "Next lesson: position-to-term rules.",
   "graph": S([20, 23, 26, 29], pos=True),
   "notes": "Constant difference = linear. The 1st term is already there with no jumps, so each later position needs one fewer jump than its number."},
}
save(Ld, "u1-l3")
