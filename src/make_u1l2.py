# Builds u1-l2.json: Year 8 Unit 1 Lesson 2, Tracking calculations
# L.O.1 write a tracking calculation for any number in a number grid (full rows × columns + column), and work back to where a number is
# L.O.2 the row number is the position of a term in a column, so a term = columns × position, shifted back: for any position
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
cell = lambda c, r, k, start=1: start + (r - 1) * c + (k - 1)          # row r, column k (both from 1) of a c-column grid
term = lambda c, k, n: c * n - (c - k)                                 # nth term of column k, grid starting at 1
# every number used below, checked
assert cell(5, 4, 3) == 18 == 5 * 3 + 3 == term(5, 3, 4) == 5 * 4 - 2
assert cell(6, 5, 2) == 26 == 6 * 4 + 2 and cell(7, 10, 4) == 67 == 7 * 9 + 4 and cell(4, 12, 3) == 47 == 4 * 11 + 3
assert 45 == 6 * 7 + 3 and 61 == 8 * 7 + 5 and cell(6, 8, 3) == 45 and cell(8, 8, 5) == 61
assert cell(5, 8, 3) == 38 and cell(6, 4, 2) == 20 and cell(6, 9, 2) == 50 and cell(7, 6, 3) == 38 and cell(9, 8, 4) == 67 and cell(5, 7, 4, 0) == 33
assert cell(8, 6, 1) == 41 and cell(6, 10, 4) == 58 and cell(8, 6, 5) == 45
assert term(7, 4, 6) == 39 == 7 * 6 - 3 and term(5, 3, 50) == 248 and term(7, 6, 40) == 279 and [term(6, 4, n) for n in (1, 2, 3, 4)] == [4, 10, 16, 22] and [term(9, 1, n) for n in (1, 2, 3)] == [1, 10, 19]
assert [term(5, 4, n) for n in (1, 4, 10)] == [4, 19, 49] and term(6, 2, 8) == 44 == 6 * 8 - 4 and term(7, 3, 20) == 136 and [9 * n - 5 for n in (1, 2, 3)] == [4, 13, 22]
assert 8 * 20 - 3 == 157 and all(4 * n - 2 == 4 * (n - 1) + 2 for n in range(1, 50)) and term(4, 3, 10) == 39 == 4 * 10 - 1 and [6 * n - 1 for n in (1, 2, 3, 4)] == [5, 11, 17, 23]
assert 5 * 12 + 2 == 62 and term(6, 4, 9) == 52 == 6 * 9 - 2
assert cell(7, 5, 4) == 32 and 25 == 7 * 3 + 4 and 30 == 7 * 4 + 2 and 100 == 7 * 14 + 2
assert cell(5, 4, 2) == 17 and cell(6, 4, 4) == 22 and cell(8, 5, 6) == 38 and cell(9, 4, 7) == 34 and term(5, 2, 6) == 27 and term(6, 4, 5) == 28
assert [3 * n + 1 for n in (1, 2, 3, 4)] == [4, 7, 10, 13] and [5 * n - 1 for n in (1, 2, 3, 4)] == [4, 9, 14, 19] and 40 == 6 * 6 + 4 and 50 == 7 * 7 + 1
assert cell(7, 9, 3, 0) == 58 and cell(6, 8, 5, 0) == 46 and 9 * 25 - 3 == 222 and 7 * 30 - 5 == 205 and 100 == 11 * 9 + 1 and 100 == 12 * 8 + 4
assert [8 * n - 1 for n in (1, 2, 3, 4)] == [7, 15, 23, 31] and [3 * n - 1 for n in (1, 2, 3, 4)] == [2, 5, 8, 11] and 7 * 29 - 3 == 200 and 153 % 8
assert 8 * 63 - 5 == 499 and 8 * 64 - 5 == 507 and 7 * 43 - 2 == 299 and 7 * 44 - 2 == 306 and 50 == 12 * 4 + 2 and 30 == 9 * 3 + 3
assert cell(7, 8, 2) == 51 and 6 * 20 - 1 == 119 and cell(9, 6, 4) == 49 and 4 * 25 - 1 == 99
TRACK = " "  # (spacing helper, unused)

Ld = {
 "id": "U1-L2", "unit": "Year 8 · Sequences", "title": "Tracking calculations",
 "objectives": [
  {"n": "1", "short": "Tracking calculations", "head": "Tracking calculations",
   "text": "I can write a tracking calculation for any number in a number grid, and use one to find which row and column a number is in.",
   "pos": "Understand use of tracking calculations to generate sequences shifted from sets of multiples; be able to use tracking calculations to work out terms in number grids", "cycle": "Part 1"},
  {"n": "2", "short": "Rows and positions", "head": "Rows and positions",
   "text": "I can explain why the row number is the position of a term in a column, and write a tracking calculation for a term in any position.",
   "pos": "Experience generalising through use of tracking calculations; experience connecting row numbers to positions in a sequence", "cycle": "Part 2"}],
 "timing": TIMING("tracking calculations", "rows and positions"), "pace": PACE,
 "resources": "Blank number grids (5, 6 and 7 columns). A calendar page for the problem-solving slide. Exit ticket B slips.",
 "prereq": [
  {"title": "Number grids", "remind": "Going down one row adds the number of columns.", "eg": "5 columns: 3, 8, 13, 18"},
  {"title": "Multiply first", "remind": "In a calculation, multiply before you add or subtract.", "eg": "6 × 3 + 4 = 18 + 4 = 22"},
  {"title": "Times tables", "remind": "The end of each row of a grid starting at 1 is a multiple of the columns.", "eg": "5 columns: rows end 5, 10, 15"}],
 "explore": {"title": "tracking grid",
  "intro": "A guided investigation, then free play. Drag the orange handle to change the number of columns. Tap any number to see its tracking calculation.",
  "prompts": ["How many full rows are above the number you tapped? Why does that matter?", "How could you find the number in row 50 without drawing 50 rows?", "In a column, what is the link between the row number and the position of a term?", "Why is going to the end of the row and back the same as full rows and then across?"]},
 "keywords": [KW["tracking calculation"], KW["position"], KW["term"], KW["multiple"], KW["generalise"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U1 L1 Number grid sequences", "q": "A 6-column grid starts at 1. What is the 5th term of the column that starts with 4?", "a": "28"},
  {"tag": "LAST WEEK · Y7 U17 L6 Percentage of an amount", "q": "Work out 35% of 60.", "a": "21"},
  {"tag": "LAST MONTH · Y7 U16 L2 In the same ratio", "q": "Are 4 : 6 and 10 : 15 in the same ratio?", "a": "Yes: both simplify to 2 : 3"},
  {"tag": "LAST YEAR · Y7 U1 L2 Addition and subtraction", "q": "Work out 4083 − 1567.", "a": "2516"}],
 "cycles": [
  {"short": "Tracking calculations", "title": "Tracking calculations", "los": "Objective 1", "sectionAnim": "track",
   "concept": {"title": "Count the full rows, then go across",
    "points": ["You don't need to count along a number grid to find a number.",
               "Count the full rows above it: each full row is the number of columns. Then go across to its column.",
               "Row 4, column 3 of a 5-column grid: 3 full rows, then 3 across: 5 × 3 + 3. That is a tracking calculation."],
    "key": "Number = columns × full rows + column",
    "graph": G(5, hl=[], fill=15, ring=[18]),
    "notes": "5 × 3 + 3 = 18. Keep the calculation, not just 18: it shows where the number is."},
   "pairs": [
    {"change": "a number in the grid.",
     "method": {"title": "Writing a tracking calculation", "steps": [["Count the full rows above it.", "row 4: 3 full rows"], ["Multiply by the columns.", "5 × 3"], ["Add the column number.", "5 × 3 + 3 = 18"]]},
     "ido": {"q": "Write the tracking calculation for the number in row 4, column 3 of this 5-column grid. Work it out.", "steps": ["3 full rows", "5 × 3", "5 × 3 + 3 = 18"], "graph": G(5, fill=15, ring=[18])},
     "wedo": {"q": "Write the tracking calculation for the number in row 5, column 2 of this 6-column grid. Work it out.", "steps": ["4 full rows", "6 × 4", "6 × 4 + 2 = 26"], "graph": G(6, fill=24, ring=[26])}},
    {"change": "beyond the grid.",
     "method": {"title": "Rows you can't see", "steps": [["The row number tells you the full rows.", "row 10: 9 full rows"], ["Multiply by the columns.", "7 × 9"], ["Add the column number.", "7 × 9 + 4 = 67"]]},
     "ido": {"q": "A 7-column grid starts at 1. Use a tracking calculation to find the number in row 10, column 4.", "steps": ["9 full rows", "7 × 9", "7 × 9 + 4 = 67"]},
     "wedo": {"q": "A 4-column grid starts at 1. Use a tracking calculation to find the number in row 12, column 3.", "steps": ["11 full rows", "4 × 11", "4 × 11 + 3 = 47"]}},
    {"change": "working backwards.",
     "method": {"title": "Where is a number?", "steps": [["Split it: columns × full rows + the rest.", "45 = 6 × 7 + 3"], ["One more than the full rows is the row.", "row 8"], ["The rest is the column.", "column 3"]]},
     "ido": {"q": "A 6-column grid starts at 1. Which row and column is 45 in?", "steps": ["45 = 6 × 7 + 3", "7 full rows: row 8", "column 3"]},
     "wedo": {"q": "An 8-column grid starts at 1. Which row and column is 61 in?", "steps": ["61 = 8 × 7 + 5", "row 8", "column 5"]}}],
   "cloze": {"text": "A {tracking} calculation shows how a number is made: the number of full {rows} times the number of {columns}, add the column number.",
             "extra": ["position", "difference", "terms"]},
   "mcqs": [
    {"q": "A 6-column grid starts at 1. Which tracking calculation gives the number in row 5, column 4?", "opts": ["6 × 4 + 4", "6 × 5 + 4", "4 × 4 + 6", "6 × 4 + 5"], "ans": "A",
     "why": ["✓ 4 full rows of 6, then 4 across", "Row 5 isn't full yet: only 4 rows are above it", "The columns and the column number are swapped", "5 is the row, not the column"], "notes": ""},
    {"q": "A 9-column grid starts at 1. 9 × 6 + 2 is the number in…", "opts": ["row 7, column 2", "row 6, column 2", "row 2, column 6", "row 9, column 2"], "ans": "A",
     "why": ["✓ 6 full rows, so it is in row 7", "6 full rows come before it, so it's the row after", "The row and column are swapped", "9 is the number of columns"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Find the number in row 8, column 3 of a 5-column grid that starts at 1.",
     "lines": ["row 8 means 8 full rows", "5 × 8 + 3 = 43"], "wrong": 0,
     "why": "Row 8 isn't full yet: only 7 full rows come before it. 5 × 7 + 3 = 38.",
     "fix": ["7 full rows come before row 8", "5 × 7 + 3 = 38"],
     "graph": G(5, rows=4, fill=15, ring=[18]), "notes": "Row 4 has 3 full rows above it: the full rows are one less than the row."}],
   "activity": {"title": "Tracking calculations", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many full rows come before the ringed number?", "a": "3"},
       {"q": "Use the diagram. Complete the tracking calculation for the ringed number: 6 × □ + □.", "a": "6 × 3 + 2"},
       {"q": "Use the diagram. Use a tracking calculation to find the number in row 9, column 2 of the same grid.", "a": "6 × 8 + 2 = 50"}],
     "yellow": [
       {"q": "A 7-column grid starts at 1. Write the tracking calculation for the number in row 6, column 3, and work it out.", "a": "7 × 5 + 3 = 38"},
       {"q": "A 9-column grid starts at 1. Which row and column is 67 in?", "a": "67 = 9 × 7 + 4: row 8, column 4"},
       {"q": "A 5-column grid starts at 0. Use a tracking calculation to find the number in row 7, column 4.", "a": "5 × 6 + 3 = 33"}],
     "red": [
       {"q": "In a number grid starting at 1, the number in row 6, column 1 is 41. How many columns does the grid have?", "a": "8 (41 = 8 × 5 + 1)"},
       {"q": "Sam says the number in row 10, column 4 of a 6-column grid starting at 1 is 6 × 10 + 4 = 64. Is he right?", "a": "No: only 9 full rows, 6 × 9 + 4 = 58"},
       {"q": "A 4-column grid starts at 1. Its rows end at 4, 8, 12, … What number ends row 25? What number is just before it?", "a": "100 and 99"}]},
    "graph": {"tier": "green", **G(6, fill=18, ring=[20])}},
   "hinge": {"q": "An 8-column grid starts at 1. Which tracking calculation gives the number in row 6, column 5?", "opts": ["8 × 5 + 5", "8 × 6 + 5", "5 × 5 + 8", "8 × 5 + 6"], "ans": "A", "fs": "26",
    "why": ["✓ 5 full rows of 8, then 5 across", "Counted row 6 as full", "The columns and column number are swapped", "Used the row number as the column"], "notes": ""}},
  {"short": "Rows and positions", "title": "Rows and positions", "los": "Objective 2", "sectionAnim": "pos",
   "concept": {"title": "The row number is the position",
    "points": ["In one column, the 1st term is in row 1, the 2nd term in row 2, and so on: the row number is the position.",
               "Row n of a grid starting at 1 ends at columns × n. The term is that far back from the end: its tracking calculation is columns × position, then back.",
               "So the column 3, 8, 13, 18, … is 5 × position − 2, for any position: the 50th term is 5 × 50 − 2."],
    "key": "Term = columns × position, then back to the column",
    "graph": G(5, rows=5, hl=[2], rowlab=True),
    "notes": "Row 4 ends at 20, and the 4th term is 2 back: 5 × 4 − 2 = 18. The same number as 5 × 3 + 3."},
   "pairs": [
    {"change": "the position is the row.",
     "method": {"title": "The row is the position", "steps": [["The position is the row.", "4th term: row 4"], ["The row ends at columns × position.", "5 × 4 = 20"], ["Go back to the column.", "column 3 is 2 back: 5 × 4 − 2 = 18"]]},
     "ido": {"q": "A 5-column grid starts at 1. Write the tracking calculation for the 4th term of the column that starts with 3.", "steps": ["Row 4", "Row 4 ends at 5 × 4", "2 back: 5 × 4 − 2 = 18"], "graph": G(5, hl=[2], rowlab=True)},
     "wedo": {"q": "A 7-column grid starts at 1. Write the tracking calculation for the 6th term of the column that starts with 4.", "steps": ["Row 6", "Row 6 ends at 7 × 6", "3 back: 7 × 6 − 3 = 39"]}},
    {"change": "a big position.",
     "method": {"title": "Any position", "steps": [["The difference is the columns.", "+5: 5 columns"], ["Compare the 1st term with columns × 1.", "3 = 5 × 1 − 2"], ["Use the same calculation.", "50th: 5 × 50 − 2 = 248"]]},
     "ido": {"q": "Find the 50th term of 3, 8, 13, 18, …", "steps": ["+5", "3 = 5 × 1 − 2", "5 × 50 − 2 = 248"], "graph": S([3, 8, 13, 18], pos=True)},
     "wedo": {"q": "Find the 40th term of 6, 13, 20, 27, …", "steps": ["+7", "6 = 7 × 1 − 1", "7 × 40 − 1 = 279"], "graph": S([6, 13, 20, 27], pos=True)}},
    {"change": "any position.",
     "method": {"title": "Generalising", "steps": [["Write the calculation for a few positions.", "6 × 1 − 2, 6 × 2 − 2, 6 × 3 − 2"], ["Spot what changes.", "only the position"], ["Write it for position n.", "6 × n − 2"]]},
     "ido": {"q": "Write the tracking calculation for the term in position n of 4, 10, 16, 22, …", "steps": ["6 × 1 − 2, 6 × 2 − 2, 6 × 3 − 2", "Only the position changes", "6 × n − 2"], "graph": S([4, 10, 16, 22], pos=True)},
     "wedo": {"q": "Write the tracking calculation for the term in position n of 1, 10, 19, 28, …", "steps": ["9 × 1 − 8, 9 × 2 − 8, 9 × 3 − 8", "Only the position changes", "9 × n − 8"], "graph": S([1, 10, 19, 28], pos=True)}}],
   "cloze": {"text": "In one column of a number grid, the {row} number is the position of a term. Row 5 of a 6-column grid ends at 6 × 5, so the 5th term of the column starting 4 is 6 × 5 {−} 2. This works for any {position}.",
             "extra": ["column", "+", "difference"]},
   "mcqs": [
    {"q": "3, 7, 11, 15, … is a column of a 4-column grid. Which tracking calculation gives its 10th term?", "opts": ["4 × 10 − 1", "4 × 10 + 3", "3 × 10 + 4", "4 × 9 − 1"], "ans": "A",
     "why": ["✓ Row 10 ends at 40, and the term is 1 back", "Added the first term instead of shifting back", "The first term isn't the difference", "That's the 9th term"], "notes": ""},
    {"q": "Which sequence has the tracking calculation 6 × n − 1 for the term in position n?", "opts": ["5, 11, 17, 23", "6, 12, 18, 24", "7, 13, 19, 25", "5, 10, 15, 20"], "ans": "A",
     "why": ["✓ 6 × 1 − 1, 6 × 2 − 1, …", "That's 6 × n with no shift", "That's 6 × n + 1", "That goes up by 5, not 6"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "7, 12, 17, 22, … is a column of a 5-column grid. Find its 12th term.",
     "lines": ["the difference is 5, so use 5 × 12", "the first term is 7", "5 × 12 + 7 = 67"], "wrong": 2,
     "why": "The shift isn't the first term: compare 7 with 5 × 1. 7 = 5 × 1 + 2, so the 12th term is 5 × 12 + 2 = 62.",
     "fix": ["7 = 5 × 1 + 2", "5 × 12 + 2 = 62"],
     "graph": S([7, 12, 17, 22], pos=True), "notes": "Check it with the 1st term: 5 × 1 + 7 = 12, which isn't 7."}],
   "activity": {"title": "Rows and positions", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The shaded column is a sequence. Which row is its 4th term in?", "a": "4"},
       {"q": "Use the diagram. Row 4 ends at 5 × 4 = 20. How many back from 20 is the 4th term of the shaded column?", "a": "1"},
       {"q": "Use the diagram. Complete the tracking calculation for the 10th term of the shaded column, 5 × 10 − □, and work it out.", "a": "5 × 10 − 1 = 49"}],
     "yellow": [
       {"q": "A 6-column grid starts at 1. Write the tracking calculation for the 8th term of the column that starts with 2, and work it out.", "a": "6 × 8 − 4 = 44"},
       {"q": "3, 10, 17, 24, … is a column of a 7-column grid. Use a tracking calculation to find its 20th term.", "a": "7 × 20 − 4 = 136"},
       {"q": "The tracking calculation for the term in position n of a sequence is 9 × n − 5. What are its first three terms?", "a": "4, 13, 22"}],
     "red": [
       {"q": "Which position in the sequence 5, 13, 21, 29, … is 157?", "a": "The 20th: 8 × 20 − 3 = 157"},
       {"q": "For 2, 6, 10, 14, … Ava writes 4 × position − 2. Bo writes 4 × (position − 1) + 2. Do they always give the same term?", "a": "Yes: they are the same number of full rows and across, written two ways"},
       {"q": "A column of a number grid starting at 1 has the tracking calculation 12 × n − 7. How many columns does the grid have, and which column is it?", "a": "12 columns, column 5"}]},
    "graph": {"tier": "green", **G(5, rows=5, hl=[3], rowlab=True)}},
   "problem": {"title": "Calendar days",
    "context": "A calendar is a 7-column number grid. In this month, the 1st is a Monday, so the Mondays are 1, 8, 15, 22, 29.",
    "question": "(a) Write the tracking calculation for the date of the 4th Thursday, and work it out. (b) Which day of the week is the 30th? (c) In a year where 1 January is a Monday, which day of the week is day 100 of the year?",
    "think": ["Each week is a row of 7.", "Thursday is column 4.", "Split 100 into 7 × full weeks + the rest."],
    "graph": G(7, rows=5, hl=[3], heads=["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], aspect=1.9),
    "answer": ["(a) Thursdays are column 4: 7 × 3 + 4 = 25, so the 25th.", "(b) 30 = 7 × 4 + 2: column 2, a Tuesday.", "(c) 100 = 7 × 14 + 2: column 2, a Tuesday."],
    "notes": "(c) works because days of the year keep running across the same 7 columns, week after week."},
   "hinge": {"q": "A 6-column grid starts at 1. Which tracking calculation gives the 9th term of the column that starts with 4?", "opts": ["6 × 9 − 2", "6 × 9 + 4", "4 × 9 − 2", "6 × 8 − 2"], "ans": "A", "fs": "26",
    "why": ["✓ Row 9 ends at 54, then 2 back", "Added the first term instead of shifting back", "The first term isn't the difference", "That's the 8th term"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Write the tracking calculation for the ringed number, and work it out.", "5 × 3 + 2 = 17",
        ["3 full rows above it", "5 × 3", "+ 2 across: 17"],
        tw("Use the diagram. Write the tracking calculation for the ringed number, and work it out.", "6 × 3 + 4 = 22", ["3 full rows", "6 × 3", "+ 4: 22"], G(6, rows=5, fill=18, ring=[22])), G(5, rows=5, fill=15, ring=[17])),
   item("LO1", "An 8-column grid starts at 1. Find the number in row 5, column 6.", "8 × 4 + 6 = 38",
        ["4 full rows", "8 × 4 = 32", "+ 6 = 38"],
        tw("A 9-column grid starts at 1. Find the number in row 4, column 7.", "9 × 3 + 7 = 34", ["3 full rows", "27", "+ 7 = 34"])),
   item("LO2", "2, 7, 12, 17, … is a column of a 5-column grid. Write the tracking calculation for its 6th term, and work it out.", "5 × 6 − 3 = 27",
        ["Row 6 ends at 5 × 6", "2 = 5 − 3: 3 back", "5 × 6 − 3 = 27"],
        tw("4, 10, 16, … is a column of a 6-column grid. Write the tracking calculation for its 5th term.", "6 × 5 − 2 = 28", ["Row 5 ends at 30", "2 back", "28"])),
   item("LO2", "Write the first four terms of the sequence with tracking calculation 3 × n + 1.", "4, 7, 10, 13",
        ["n = 1: 3 + 1", "n = 2: 6 + 1", "4, 7, 10, 13"],
        tw("Write the first four terms of the sequence with tracking calculation 5 × n − 1.", "4, 9, 14, 19", ["5 − 1", "10 − 1", "4, 9, 14, 19"])),
   item("LO1", "A 6-column grid starts at 1. Which row is 40 in?", "Row 7",
        ["40 = 6 × 6 + 4", "6 full rows", "Row 7"],
        tw("A 7-column grid starts at 1. Which row is 50 in?", "Row 8", ["50 = 7 × 7 + 1", "7 full rows", "Row 8"]))],
  "silver": [
   item("LO1", "A 7-column grid starts at 0. Use a tracking calculation to find the number in row 9, column 3.", "7 × 8 + 2 = 58",
        ["Row 1 is 0 to 6, so column 3 starts at 2", "8 full rows: 7 × 8", "+ 2 = 58"],
        tw("A 6-column grid starts at 0. Use a tracking calculation to find the number in row 8, column 5.", "6 × 7 + 4 = 46", ["Column 5 starts at 4", "6 × 7", "+ 4 = 46"])),
   item("LO2", "Find the 25th term of 6, 15, 24, 33, …", "9 × 25 − 3 = 222",
        ["+9", "6 = 9 × 1 − 3", "9 × 25 − 3 = 222"],
        tw("Find the 30th term of 2, 9, 16, 23, …", "7 × 30 − 5 = 205", ["+7", "2 = 7 − 5", "205"])),
   item("LO1", "An 11-column grid starts at 1. Which row and column is 100 in?", "Row 10, column 1",
        ["100 = 11 × 9 + 1", "9 full rows: row 10", "Column 1"],
        tw("A 12-column grid starts at 1. Which row and column is 100 in?", "Row 9, column 4", ["100 = 12 × 8 + 4", "Row 9", "Column 4"])),
   item("LO2", "Write the tracking calculation for the term in position n of 7, 15, 23, 31, …", "8 × n − 1",
        ["+8", "7 = 8 × 1 − 1", "8 × n − 1"],
        tw("Write the tracking calculation for the term in position n of 2, 5, 8, 11, …", "3 × n − 1", ["+3", "2 = 3 − 1", "3 × n − 1"])),
   item("LO2", "Is 200 in the sequence 4, 11, 18, 25, …? Use a tracking calculation.", "Yes: 7 × 29 − 3 = 200, the 29th term",
        ["7 × n − 3", "200 + 3 = 203 = 7 × 29", "Yes, the 29th term"],
        tw("Is 150 in the sequence 5, 13, 21, 29, …?", "No: 150 + 3 = 153, not a multiple of 8", ["8 × n − 3", "153", "Not a multiple of 8: no"]))],
  "gold": [
   item("LO2", "Which is the first term of 3, 11, 19, 27, … that is greater than 500?", "The 64th term, 507",
        ["8 × n − 5", "8 × 63 − 5 = 499: too small", "8 × 64 − 5 = 507"],
        tw("Which is the first term of 5, 12, 19, 26, … that is greater than 300?", "The 44th term, 306", ["7 × n − 2", "7 × 43 − 2 = 299", "306"])),
   item("LO1", "In a number grid starting at 1, 50 is in row 5, column 2. How many columns does the grid have?", "12",
        ["4 full rows, then 2 across", "50 − 2 = 48 = 4 full rows", "48 ÷ 4 = 12"],
        tw("In a number grid starting at 1, 30 is in row 4, column 3. How many columns?", "9", ["3 full rows", "30 − 3 = 27", "27 ÷ 3 = 9"])),
   item("LO2", "Two columns of the same grid have tracking calculations 9 × n − 4 and 9 × n − 7. Explain why they never share a number.", "Every term of the first is 4 less than a multiple of 9, and every term of the second is 7 less. No number can be both.",
        ["9 × n − 4: 4 back from a multiple of 9", "9 × n − 7: 7 back", "Never both: different columns"],
        tw("Explain why 6 × n − 1 and 6 × n − 5 never share a number.", "One is always 1 less than a multiple of 6, the other 5 less: different columns.", ["1 back", "5 back", "Never both"])),
   item("LO1", "Explain why, in a 10-column grid starting at 1, every number in column 7 ends in 7.", "Its tracking calculation is 10 × full rows + 7: a multiple of 10, then 7 more.",
        ["10 × full rows + 7", "Multiples of 10 end in 0", "So it ends in 7"],
        tw("Explain why, in a 5-column grid starting at 1, every number in column 5 is a multiple of 5.", "5 × full rows + 5 = 5 × the row: a multiple of 5.", ["5 × full rows + 5", "= 5 × row", "A multiple of 5"])),
   item("LO2", "The sequences 4 × n − 1 and 6 × n − 1 both contain 11. What is the next number in both?", "23",
        ["Both are 1 less than a multiple", "Multiples of both 4 and 6: 12, 24", "11, then 23"],
        tw("The sequences 3 × n + 2 and 5 × n + 2 both contain 17. What is the next number in both?", "32", ["Both are 2 more than a multiple", "Multiples of 3 and 5: 15, 30", "32"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A 7-column grid starts at 1. Write the tracking calculation for the number in row 8, column 2, and work it out.", "a": "7 × 7 + 2 = 51"},
           {"q": "5, 11, 17, 23, … is a column of a 6-column grid. Write the tracking calculation for its 20th term, and work it out.", "a": "6 × 20 − 1 = 119"}],
 "exitB": [{"q": "A 9-column grid starts at 1. Write the tracking calculation for the number in row 6, column 4, and work it out.", "a": "9 × 5 + 4 = 49"},
           {"q": "3, 7, 11, 15, … is a column of a 4-column grid. Write the tracking calculation for its 25th term, and work it out.", "a": "4 × 25 − 1 = 99"}],
 "plenary": {"q": "Why is the row number the same as the position of a term in a column? How does that help you find the 100th term?",
   "follow": "Next lesson: generalising linear sequences.",
   "graph": G(5, rows=5, hl=[2], rowlab=True),
   "notes": "Each row holds one term of the column, so the 4th term is in row 4. Row 100 ends at columns × 100, so the 100th term is columns × 100, then back to the column."},
}
save(Ld, "u1-l2")
