# Builds u1-l5.json: Year 8 Unit 1 Lesson 5, Number grid sequences (descending)
# L.O.1 descending linear sequences: read number grid columns upwards (constant negative difference), continue past zero, missing terms
# L.O.2 position-to-term rules for any linear sequence: zero term − d n; use them; multiplying a sequence multiplies the difference and the zero term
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
Rd = lambda z, d, n: z - d * n                     # descending rule z − d n
dseq = lambda z, d, k=4: [Rd(z, d, n) for n in range(1, k + 1)]
up = lambda c, k, rows: [k + (r - 1) * c for r in range(rows, 0, -1)]   # column k of a c-column grid, read upwards
# every number used below, checked
assert [5 * n + 1 for n in (1, 2, 3, 4)] == [6, 11, 16, 21] and 3 + 5 * 7 == 38 and 15 // 3 * 5 == 25 and 34 * 6 == 204
assert up(6, 4, 5) == [28, 22, 16, 10, 4] and up(7, 5, 5) == [33, 26, 19, 12, 5] and [14 - 4 * i for i in range(7)] == [14, 10, 6, 2, -2, -6, -10] and [15 - 3 * i for i in range(7)] == [15, 12, 9, 6, 3, 0, -3]
assert (9 - 30) // 3 == -7 and [30 - 7 * i for i in range(4)] == [30, 23, 16, 9] and [40 - 8 * i for i in range(4)] == [40, 32, 24, 16]
assert up(5, 2, 5) == [22, 17, 12, 7, 2] and 2 - 5 == -3 and -3 - 5 == -8 and [23 - 4 * i for i in range(7)] == [23, 19, 15, 11, 7, 3, -1] and 35 - 3 == 32 and [45 - 9 * i for i in range(4)] == [45, 36, 27, 18]
assert up(8, 4, 6) == [44, 36, 28, 20, 12, 4] and (28 - 60) // 4 == -8 and 60 - 16 == 44 and len([x for x in range(50, 0, -7)]) == 8
assert dseq(43, 3) == [40, 37, 34, 31] and dseq(29, 4) == [25, 21, 17, 13] and Rd(43, 3, 20) == -17 and Rd(50, 4, 15) == -10
assert [3 * (4 * n + 1) for n in (1, 2, 3)] == [15, 27, 39] == [12 * n + 3 for n in (1, 2, 3)] and [5 * Rd(20, 2, n) for n in (1, 2, 3)] == [90, 80, 70] == [Rd(100, 10, n) for n in (1, 2, 3)]
assert dseq(23, 3) == [20, 17, 14, 11] and Rd(30, 4, 10) == -10 and dseq(21, 3) == [18, 15, 12, 9] and dseq(30, 4) == [26, 22, 18, 14]
assert dseq(55, 5) == [50, 45, 40, 35] and Rd(100, 3, 25) == 25 and dseq(12, 5, 3) == [7, 2, -3] and Rd(80, 7, 11) == 3 and Rd(80, 7, 12) == -4
assert [4 * (3 * n + 2) for n in (1, 2)] == [12 * n + 8 for n in (1, 2)] and Rd(40, 6, 15) == -50
assert dseq(92, 7) == [85, 78, 71, 64] and Rd(92, 7, 8) == 36 and Rd(92, 7, 10) == 22 and Rd(92, 7, 11) == 15 and Rd(92, 7, 4) == Rd(80, 4, 4) == 64
assert dseq(39, 4) == [35, 31, 27, 23] and up(6, 3, 4) == [21, 15, 9, 3] and up(4, 1, 5) == [17, 13, 9, 5, 1]
assert Rd(50, 3, 10) == 20 and Rd(40, 5, 8) == 0 and dseq(21, 2) == [19, 17, 15, 13] and dseq(70, 10) == [60, 50, 40, 30]
assert [52 - 7 * i for i in range(4)] == [52, 45, 38, 31] and [70 - 12 * i for i in range(4)] == [70, 58, 46, 34] and up(9, 6, 6) == [51, 42, 33, 24, 15, 6] and up(8, 5, 6) == [45, 37, 29, 21, 13, 5]
assert dseq(51, 7) == [44, 37, 30, 23] and dseq(41, 8) == [33, 25, 17, 9] and Rd(75, 4, 30) == -45 and Rd(60, 2, 40) == -20
assert len(range(100, 0, -7)) == 15 and len(range(60, 0, -5)) == 12 and Rd(150, 8, 18) == 6 and Rd(150, 8, 19) == -2 and Rd(90, 7, 12) == 6 and Rd(90, 7, 13) == -1
assert Rd(20, 6, 20) == -100 and (25 + 45) % 4 and 3 * 12 + 10 == Rd(70, 2, 12) == 46 and 4 * 9 + 5 == Rd(50, 1, 9) == 41
assert [21 - 5 * i for i in range(7)] == [21, 16, 11, 6, 1, -4, -9] and dseq(35, 3) == [32, 29, 26, 23] and [14 - 3 * i for i in range(7)] == [14, 11, 8, 5, 2, -1, -4] and dseq(49, 4) == [45, 41, 37, 33]

Ld = {
 "id": "U1-L5", "unit": "Year 8 · Sequences", "title": "Number grid sequences",
 "objectives": [
  {"n": "1", "short": "Descending sequences", "head": "Descending sequences",
   "text": "I can read descending linear sequences from a number grid, continue them past zero, and fill in missing terms.",
   "pos": "Understand descending linear sequences using number grids; be able to identify and form descending linear sequences", "cycle": "Part 1"},
  {"n": "2", "short": "Rules for any sequence", "head": "Rules for any linear sequence",
   "text": "I can find and use the position-to-term rule of any linear sequence, including ones that go down, and explain what multiplying a sequence does to its rule.",
   "pos": "Be able to use and form position-to-term rules for any linear sequence; experience manipulating sequences using multipliers", "cycle": "Part 2"}],
 "timing": TIMING("descending sequences", "rules for any linear sequence"), "pace": PACE,
 "resources": "Blank number grids (5, 6 and 8 columns). Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Negative numbers", "remind": "Counting down past zero gives negative numbers.", "eg": "2 − 5 = −3"},
  {"title": "Position-to-term rules", "remind": "Difference × n, plus the zero term.", "eg": "7, 11, 15: 4n + 3"},
  {"title": "Number grid columns", "remind": "Going down a row adds the number of columns.", "eg": "6 columns: 4, 10, 16"}],
 "explore": {"title": "upside-down grid",
  "intro": "A guided investigation, then free play. Drag the orange handle to change the columns. Tap a number to start a sequence, choose to read the column down or up, and try the multiplier buttons.",
  "prompts": ["What happens to the difference when you read a column upwards?", "What comes after the top row?", "How do you find the zero term of a sequence that goes down?", "What does multiplying every term do to the rule?"]},
 "keywords": [KW["descending"], KW["constant difference"], KW["linear sequence"], KW["position-to-term rule"], KW["term"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L4 Position-to-term rules", "q": "Find the rule for 6, 11, 16, 21, …", "a": "5n + 1"},
  {"tag": "LAST WEEK · Y8 U1 L1 Number grid sequences", "q": "A 7-column grid starts at 1. What is the 6th term of the column that starts with 3?", "a": "38"},
  {"tag": "LAST MONTH · Y7 U16 L5 Ratio and proportion", "q": "The ratio of boys to girls in a club is 3 : 5. There are 15 boys. How many girls are there?", "a": "25"},
  {"tag": "LAST YEAR · Y7 U2 L1 Multiplication", "q": "Work out 34 × 6.", "a": "204"}],
 "cycles": [
  {"short": "Descending sequences", "title": "Descending sequences", "los": "Objective 1", "sectionAnim": "up",
   "concept": {"title": "Read the grid upwards",
    "points": ["Read a number grid column upwards and each number is the number of columns less than the one below it.",
               "28, 22, 16, 10, 4 goes down by 6 each time: a descending sequence with difference −6.",
               "It is still linear: the difference is the same every time. Keep going past the top: 4, −2, −8."],
    "key": "Descending linear: the same negative difference every time",
    "graph": G(6, rows=5, hl=[3], arrows=True, up=True),
    "notes": "Going down past zero is fine: 4 − 6 = −2."},
   "pairs": [
    {"change": "reading up a grid.",
     "method": {"title": "Reading up a grid", "steps": [["Start at the bottom of the column.", "28"], ["Going up a row takes away the columns.", "− 6"], ["The difference is negative.", "28, 22, 16, 10, 4: −6"]]},
     "ido": {"q": "A 6-column grid starts at 1 and has 5 rows. Read the column that starts at 28 upwards. What is the difference?", "steps": ["28", "− 6 each row", "28, 22, 16, 10, 4: −6"], "graph": G(6, rows=5, hl=[3], arrows=True, up=True)},
     "wedo": {"q": "A 7-column grid starts at 1 and has 5 rows. Read the column that starts at 33 upwards. What is the difference?", "steps": ["33", "− 7 each row", "33, 26, 19, 12, 5: −7"]}},
    {"change": "past zero.",
     "method": {"title": "Past zero", "steps": [["Find the difference.", "−4"], ["Keep taking it away, even below zero.", "2 − 4 = −2"], ["Write the terms.", "−2, −6, −10"]]},
     "ido": {"q": "Write the next three terms of 14, 10, 6, 2, …", "steps": ["−4", "2 − 4 = −2", "−2, −6, −10"], "graph": S([14, 10, 6, 2])},
     "wedo": {"q": "Write the next three terms of 15, 12, 9, 6, …", "steps": ["−3", "6 − 3 = 3", "3, 0, −3"], "graph": S([15, 12, 9, 6])}},
    {"change": "missing terms.",
     "method": {"title": "Missing terms going down", "steps": [["Find the change between the terms you know.", "9 − 30 = −21"], ["Share it between the jumps.", "3 jumps: −7"], ["Fill the gaps.", "30, 23, 16, 9"]]},
     "ido": {"q": "Fill in the gaps in the linear sequence 30, □, □, 9.", "steps": ["9 − 30 = −21", "3 jumps: −7", "30, 23, 16, 9"]},
     "wedo": {"q": "Fill in the gaps in the linear sequence 40, □, 24, □.", "steps": ["24 − 40 = −16", "2 jumps: −8", "40, 32, 24, 16"]}}],
   "cloze": {"text": "A {descending} sequence goes down. If it goes down by the same amount every time it is linear, with a {negative} difference. Reading a 6-column grid upwards, the difference is {−6}.",
             "extra": ["ascending", "6", "positive"]},
   "mcqs": [
    {"q": "Which sequence is descending and linear?", "opts": ["20, 17, 14, 11", "20, 10, 5, 2.5", "20, 18, 15, 11", "11, 14, 17, 20"], "ans": "A",
     "why": ["✓ −3 every time", "It halves: −10, −5, −2.5", "−2, −3, −4: the difference changes", "It goes up by 3: ascending"], "notes": ""},
    {"q": "What is the next term of 9, 5, 1, −3, …?", "opts": ["−7", "1", "−1", "7"], "ans": "A",
     "why": ["✓ −4 every time", "Went back up: −3 + 4", "Took off 2 instead of 4", "Dropped the sign: −3 − 4 = −7"], "notes": ""}],
   "miscons": [
    {"who": "Theo", "task": "Write the next two terms of 8, 5, 2, …",
     "lines": ["the difference is −3", "2 − 3 = 1", "1 − 3 = −2"], "wrong": 1,
     "why": "2 − 3 goes below zero: it is −1, not 1. The next two terms are −1 and −4.",
     "fix": ["2 − 3 = −1", "−1 − 3 = −4"],
     "graph": S([8, 5, 2]), "notes": "Count down on a number line: 2, 1, 0, −1."}],
   "activity": {"title": "Descending sequences", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Read the shaded column upwards, starting at 22. Write the first three terms.", "a": "22, 17, 12"},
       {"q": "Use the diagram. How much does the sequence go down by each time?", "a": "5"},
       {"q": "Use the diagram. Keep the sequence going past the top of the grid. What are the next two terms after 2?", "a": "−3, −8"}],
     "yellow": [
       {"q": "Write the next three terms of 23, 19, 15, 11, …", "a": "7, 3, −1"},
       {"q": "Is 50, 44, 39, 35, … linear? If the pattern of differences carries on, what is the next term?", "a": "No (−6, −5, −4); 32"},
       {"q": "Fill in the gaps in the linear sequence 45, □, □, 18.", "a": "36, 27"}],
     "red": [
       {"q": "An 8-column grid starts at 1 and has 6 rows. Read the column that starts at 44 upwards. What is its 2nd term, and the last term in the grid?", "a": "36; 4"},
       {"q": "A descending linear sequence has 1st term 60 and 5th term 28. What is its 3rd term?", "a": "44 (difference −8)"},
       {"q": "How many positive terms does 50, 43, 36, 29, … have?", "a": "8 (the last is 1)"}]},
    "graph": {"tier": "green", **G(5, rows=5, hl=[1], arrows=True, up=True)}},
   "hinge": {"q": "What is the next term of 7, 4, 1, …?", "opts": ["−2", "2", "−1", "0"], "ans": "A", "fs": "30",
    "why": ["✓ −3 every time", "1 − 3 goes below zero", "Took off 2", "Took off 1"], "notes": ""}},
  {"short": "Rules for any sequence", "title": "Rules for any linear sequence", "los": "Objective 2", "sectionAnim": "neg",
   "concept": {"title": "The same rule, going down",
    "points": ["Find the rule the same way when a sequence goes down. 40, 37, 34, 31 goes down by 3: the difference is −3, so the rule has −3n.",
               "The zero term is one step back up: 40 + 3 = 43.",
               "The rule is 43 − 3n (the same as −3n + 43). Check: 43 − 3 × 1 = 40."],
    "key": "Rule = zero term − (amount it goes down) × n",
    "graph": S([40, 37, 34, 31], pos=True),
    "notes": "One step back from 40 goes up: 43, not 37."},
   "pairs": [
    {"change": "a rule that goes down.",
     "method": {"title": "The rule for a sequence going down", "steps": [["How much does it go down by?", "3: so − 3n"], ["Go back one step: add the 3.", "40 + 3 = 43"], ["Write the rule.", "43 − 3n"]]},
     "ido": {"q": "Find the rule for 40, 37, 34, 31, …", "steps": ["− 3n", "40 + 3 = 43", "43 − 3n"], "graph": S([40, 37, 34, 31], pos=True)},
     "wedo": {"q": "Find the rule for 25, 21, 17, 13, …", "steps": ["− 4n", "25 + 4 = 29", "29 − 4n"], "graph": S([25, 21, 17, 13], pos=True)}},
    {"change": "using the rule.",
     "method": {"title": "Using a rule that goes down", "steps": [["Multiply the position.", "3 × 20 = 60"], ["Take it from the zero term.", "43 − 60"], ["It can be negative.", "−17"]]},
     "ido": {"q": "Find the 20th term of 43 − 3n.", "steps": ["3 × 20 = 60", "43 − 60", "−17"]},
     "wedo": {"q": "Find the 15th term of 50 − 4n.", "steps": ["4 × 15 = 60", "50 − 60", "−10"]}},
    {"change": "multipliers.",
     "method": {"title": "Multiplying a sequence", "steps": [["Multiply each term.", "5, 9, 13 → 15, 27, 39"], ["The difference and the zero term are multiplied too.", "4 × 3 = 12; 1 × 3 = 3"], ["Write the new rule.", "12n + 3"]]},
     "ido": {"q": "Multiply every term of 4n + 1 by 3. What is the new rule?", "steps": ["15, 27, 39", "+12; zero term 3", "12n + 3"]},
     "wedo": {"q": "Multiply every term of 20 − 2n by 5. What is the new rule?", "steps": ["90, 80, 70", "−10; zero term 100", "100 − 10n"]}}],
   "cloze": {"text": "For a sequence that goes down, the {difference} is negative, so n is {subtracted}. For 30, 26, 22, … the zero term is 34, so the rule is 34 {−} 4n.",
             "extra": ["added", "+", "position"]},
   "mcqs": [
    {"q": "Which rule gives 20, 17, 14, 11, …?", "opts": ["23 − 3n", "20 − 3n", "3n + 17", "17 − 3n"], "ans": "A",
     "why": ["✓ Zero term 20 + 3 = 23", "Used the first term: 20 − 3 = 17 for n = 1", "That goes up", "Went the wrong way for the zero term"], "notes": ""},
    {"q": "What is the 10th term of 30 − 4n?", "opts": ["−10", "10", "260", "−40"], "ans": "A",
     "why": ["✓ 30 − 40", "Subtracted the wrong way round: 40 − 30", "(30 − 4) × 10", "Forgot the 30"], "notes": ""}],
   "miscons": [
    {"who": "Ella", "task": "Find the rule for 18, 15, 12, 9, …",
     "lines": ["it goes down by 3, so − 3n", "zero term: 18 − 3 = 15", "15 − 3n"], "wrong": 1,
     "why": "Going back one step from 18 goes up, not down: the zero term is 18 + 3 = 21. The rule is 21 − 3n. Check: 21 − 3 = 18.",
     "fix": ["18 + 3 = 21", "21 − 3n"],
     "graph": S([18, 15, 12, 9], pos=True), "notes": "Check: 15 − 3 × 1 = 12, not 18."}],
   "activity": {"title": "Rules for any linear sequence", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How much does the sequence go down by each time? The rule has − □n.", "a": "4"},
       {"q": "Use the diagram. What is the zero term, the term before the 1st?", "a": "30"},
       {"q": "Use the diagram. The rule is 30 − 4n. Find the 10th term.", "a": "−10"}],
     "yellow": [
       {"q": "Find the rule for 50, 45, 40, 35, …: □ − □n.", "a": "55 − 5n"},
       {"q": "Find the 25th term of 100 − 3n.", "a": "25"},
       {"q": "Write the first three terms of 12 − 5n.", "a": "7, 2, −3"}],
     "red": [
       {"q": "Which is the first negative term of 80 − 7n? Give its position and the term.", "a": "12th: −4"},
       {"q": "Multiply every term of 3n + 2 by 4. What is the new rule: □n + □?", "a": "12n + 8"},
       {"q": "Is −50 in the sequence 40 − 6n? If so, which term is it?", "a": "Yes: 6n = 90, the 15th"}]},
    "graph": {"tier": "green", **S([26, 22, 18, 14], pos=True)}},
   "problem": {"title": "Battery life",
    "context": "A phone battery shows 92%. It loses 7% every hour, so after 1, 2, 3, 4 hours it shows 85%, 78%, 71%, 64%. Its rule is 92 − 7n.",
    "question": "(a) What does it show after 8 hours? (b) After how many whole hours does it first drop below 20%? (c) A tablet starts at 80% and loses 4% an hour. After how many hours do they show the same?",
    "think": ["Put n = 8 into the rule.", "Find when 92 − 7n is less than 20.", "The phone loses 3% an hour more than the tablet; it starts 12% ahead."],
    "graph": S([85, 78, 71, 64], pos=True),
    "answer": ["(a) 92 − 56 = 36%.", "(b) 10 hours gives 22%; 11 hours gives 15%: after 11 hours.", "(c) 12 ÷ 3 = 4 hours (both 64%)."],
    "notes": "(b) 72 ÷ 7 = 10.3, so round up to the next whole hour."},
   "hinge": {"q": "Which rule gives 35, 31, 27, 23, …?", "opts": ["39 − 4n", "35 − 4n", "4n + 31", "31 − 4n"], "ans": "A", "fs": "30",
    "why": ["✓ Zero term 35 + 4", "Used the first term", "That goes up", "Went the wrong way for the zero term"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Read the shaded column upwards from the bottom. Write its terms.", "21, 15, 9, 3",
        ["Start at 21", "− 6 each row", "21, 15, 9, 3"],
        tw("Use the diagram. Read the shaded column upwards from the bottom. Write its terms.", "17, 13, 9, 5, 1", ["17", "− 4", "17, 13, 9, 5, 1"], G(4, rows=5, hl=[0], arrows=True, up=True)), G(6, rows=4, hl=[2], arrows=True, up=True)),
   item("LO1", "Write the next three terms of 30, 26, 22, 18, …", "14, 10, 6",
        ["−4", "18 − 4 = 14", "14, 10, 6"],
        tw("Write the next three terms of 17, 14, 11, 8, …", "5, 2, −1", ["−3", "5, 2", "−1"])),
   item("LO1", "Write the next two terms of 6, 2, −2, …", "−6, −10",
        ["−4", "−2 − 4 = −6", "−10"],
        tw("Write the next two terms of 5, 3, 1, …", "−1, −3", ["−2", "−1", "−3"])),
   item("LO2", "Find the 10th term of 50 − 3n.", "20",
        ["3 × 10 = 30", "50 − 30", "20"],
        tw("Find the 8th term of 40 − 5n.", "0", ["40", "40 − 40", "0"])),
   item("LO2", "Find the rule for 19, 17, 15, 13, …", "21 − 2n",
        ["Down 2: − 2n", "19 + 2 = 21", "21 − 2n"],
        tw("Find the rule for 60, 50, 40, 30, …", "70 − 10n", ["− 10n", "70", "70 − 10n"]))],
  "silver": [
   item("LO1", "Fill in the gaps in the linear sequence 52, □, □, 31.", "45, 38",
        ["31 − 52 = −21", "3 jumps: −7", "45, 38"],
        tw("Fill in the gaps in the linear sequence 70, □, □, 34.", "58, 46", ["−36", "−12", "58, 46"])),
   item("LO1", "A 9-column grid starts at 1 and has 6 rows. Write the column that starts at 51, reading upwards.", "51, 42, 33, 24, 15, 6",
        ["Up a row: − 9", "51, 42, 33", "24, 15, 6"],
        tw("An 8-column grid starts at 1 and has 6 rows. Write the column that starts at 45, reading upwards.", "45, 37, 29, 21, 13, 5", ["− 8", "45, 37, 29", "21, 13, 5"])),
   item("LO2", "Find the rule for 44, 37, 30, 23, …", "51 − 7n",
        ["− 7n", "44 + 7 = 51", "51 − 7n"],
        tw("Find the rule for 33, 25, 17, 9, …", "41 − 8n", ["− 8n", "41", "41 − 8n"])),
   item("LO2", "Find the 30th term of 75 − 4n.", "−45",
        ["4 × 30 = 120", "75 − 120", "−45"],
        tw("Find the 40th term of 60 − 2n.", "−20", ["80", "60 − 80", "−20"])),
   item("LO2", "Multiply every term of 2n + 5 by 3. Write the new rule.", "6n + 15",
        ["7, 9, 11 → 21, 27, 33", "+6; zero term 15", "6n + 15"],
        tw("Multiply every term of 10 − 3n by 2. Write the new rule.", "20 − 6n", ["14, 8, 2", "−6; 20", "20 − 6n"]))],
  "gold": [
   item("LO1", "How many positive terms does 100, 93, 86, 79, … have?", "15 (the last is 2)",
        ["−7 each time", "100 − 7 × 14 = 2", "15 terms"],
        tw("How many positive terms does 60, 55, 50, 45, … have?", "12 (the last is 5)", ["−5", "60 − 55 = 5", "12"])),
   item("LO2", "Which is the first negative term of 150 − 8n?", "−2 (the 19th)",
        ["150 ÷ 8 = 18.75", "n = 19", "150 − 152 = −2"],
        tw("Which is the first negative term of 90 − 7n?", "−1 (the 13th)", ["90 ÷ 7 = 12.9", "n = 13", "−1"])),
   item("LO2", "Is −100 a term of 20 − 6n? Explain.", "Yes: 20 − 6n = −100 when 6n = 120, n = 20",
        ["6n = 20 + 100 = 120", "n = 20", "Yes, the 20th"],
        tw("Is −45 a term of 25 − 4n? Explain.", "No: 4n = 70 gives n = 17.5", ["4n = 70", "17.5", "Not whole: no"])),
   item("LO2", "The sequences 3n + 10 and 70 − 2n meet. In which position are their terms equal?", "The 12th (both 46)",
        ["The gap 60 closes by 5 each time", "60 ÷ 5 = 12", "Both 46"],
        tw("In which position are the terms of 4n + 5 and 50 − n equal?", "The 9th (both 41)", ["Gap 45", "Closes by 5", "9th: 41"])),
   item("LO2", "Explain why multiplying every term of a linear sequence by 2 gives another linear sequence.", "Every difference doubles, so the differences are still all the same.",
        ["The terms double", "So does each difference", "Still constant: linear"],
        tw("Explain why adding 5 to every term of a linear sequence keeps the same difference.", "Both terms in each pair go up by 5, so their difference doesn't change.", ["+5 to each", "Differences unchanged", "Same difference"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Write the next three terms of 21, 16, 11, 6, …", "a": "1, −4, −9"},
           {"q": "Find the rule for 32, 29, 26, 23, …", "a": "35 − 3n"}],
 "exitB": [{"q": "Write the next three terms of 14, 11, 8, 5, …", "a": "2, −1, −4"},
           {"q": "Find the rule for 45, 41, 37, 33, …", "a": "49 − 4n"}],
 "plenary": {"q": "How is the rule for a sequence that goes down like the rule for one that goes up? What changes?",
   "follow": "Next lesson: tracking calculations with dot chains.",
   "graph": S([40, 37, 34, 31], pos=True),
   "notes": "Both are zero term and difference × n. Going down, the difference is negative, so n is subtracted, and the zero term is one step up from the 1st term."},
}
save(Ld, "u1-l5")
