# Builds u1-l1.json: Year 8 Unit 1 Lesson 1, Number grid sequences
# L.O.1 the patterns in number grid columns; the number of columns is the constant difference down a column
# L.O.2 use number grids to form sequences with a constant difference; see them as shifted multiples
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
col = lambda c, k, start=1, n=4: [start + k + c * i for i in range(n)]   # column k (0-based) of a c-column grid
assert col(5, 2) == [3, 8, 13, 18] and col(7, 3) == [4, 11, 18, 25] and col(4, 2, 0) == [2, 6, 10, 14] and col(6, 4) == [5, 11, 17, 23]

Ld = {
 "id": "U1-L1", "unit": "Year 8 · Sequences", "title": "Number grid sequences",
 "objectives": [
  {"n": "1", "short": "Columns", "head": "Columns in a number grid",
   "text": "I can describe the patterns in the columns of a number grid, and explain why the difference down a column is the number of columns.",
   "pos": "Understand the patterns within number grids of differing columns and starting numbers; understand the link between the number of columns and constant difference in column sequences", "cycle": "Part 1"},
  {"n": "2", "short": "Shifted multiples", "head": "Shifted multiples",
   "text": "I can use a number grid to make a sequence with a constant difference, and describe it as a times table shifted up or down.",
   "pos": "Be able to use number grids to form sequences of constant difference; experience representing sequences of constant difference as 'shifted' sets of multiples", "cycle": "Part 2"}],
 "timing": TIMING("columns in a number grid", "shifted multiples"), "pace": PACE,
 "resources": "Blank number grids (5, 6 and 7 columns) for each pair. Highlighters. Exit ticket B slips.",
 "prereq": [
  {"title": "Times tables", "remind": "Multiples of a number are its times table.", "eg": "multiples of 5: 5, 10, 15, 20"},
  {"title": "Adding on", "remind": "Add the same amount each time.", "eg": "3, then + 5: 8, 13, 18"},
  {"title": "Rows and columns", "remind": "Rows go across; columns go down.", "eg": "a 5-column grid has 5 numbers in each row"}],
 "explore": {"title": "number grid",
  "intro": "A guided investigation, then free play. Drag the orange handle to change the number of columns. Tap a column to shade it and see its sequence.",
  "prompts": ["What do you add to go down one row? Why?", "What happens to every column when you change the number of columns?", "Which column is a times table? How are the others linked to it?", "How would you make a sequence that goes up by 7 each time and starts at 2?"]},
 "keywords": [KW["sequence"], KW["term"], KW["constant difference"], KW["multiple"], KW["number grid"]],
 "doNow": [
  {"tag": "YESTERDAY · Y7 U17 L8 Percentage increase and decrease", "q": "Increase £40 by 15%.", "a": "£46"},
  {"tag": "LAST WEEK · Y7 U17 L5 Percentage comparison", "q": "Work out 15% of 60.", "a": "9"},
  {"tag": "LAST MONTH · Y7 U16 L1 Groups", "q": "There are 3 boys for every 4 girls in a club. There are 12 boys. How many girls are there?", "a": "16"},
  {"tag": "LAST YEAR · Y7 U1 L1 Base 10 – integers", "q": "How many tens are there in 3456?", "a": "345"}],
 "cycles": [
  {"short": "Columns", "title": "Columns in a number grid", "los": "Objective 1", "sectionAnim": "cols",
   "concept": {"title": "Every column is a sequence",
    "points": ["Write the counting numbers in rows of the same length: a number grid.",
               "Each column makes a sequence. Going down one row, you add the number of columns.",
               "So in a 5-column grid every column goes up by 5 each time: a constant difference of 5."],
    "key": "Difference down a column = the number of columns",
    "graph": G(5, hl=[2], arrows=True),
    "notes": "Column 3: 3, 8, 13, 18, 23. +5 each time, because each row is 5 numbers long."},
   "pairs": [
    {"change": "reading a column.",
     "method": {"title": "Reading a column", "steps": [["Find the column.", "the one starting with 3"], ["Read down it.", "3, 8, 13, 18"], ["Find the difference.", "+5 each time"]]},
     "ido": {"q": "Use the 5-column grid. Write the first four terms of the column that starts with 3. What is the difference?", "steps": ["3, 8, 13, 18", "+5", "5 columns"], "graph": G(5, hl=[2])},
     "wedo": {"q": "Use the 7-column grid. Write the first four terms of the column that starts with 4. What is the difference?", "steps": ["4, 11, 18, 25", "+7", "7 columns"], "graph": G(7, hl=[3])}},
    {"change": "columns and the difference.",
     "method": {"title": "Columns give the difference", "steps": [["Count the columns.", "6 columns"], ["Going down jumps a whole row.", "6 numbers"], ["So the difference is the number of columns.", "+6"]]},
     "ido": {"q": "A number grid has 6 columns. What is the difference down each column?", "steps": ["6 numbers in each row", "Down one row: 6 on", "+6"], "graph": G(6, hl=[0, 3])},
     "wedo": {"q": "A number grid has 9 columns. What is the difference down each column?", "steps": ["9 numbers in each row", "Down one row: 9 on", "+9"]}},
    {"change": "a different starting number.",
     "method": {"title": "Other starting numbers", "steps": [["Find the first number in the grid.", "it starts at 0"], ["Write the first row.", "0, 1, 2, 3"], ["Read down the column.", "2, 6, 10, 14"]]},
     "ido": {"q": "A 4-column grid starts at 0. Write the first four terms of the third column.", "steps": ["First row 0, 1, 2, 3", "Third column starts 2", "2, 6, 10, 14"], "graph": G(4, start=0, hl=[2])},
     "wedo": {"q": "A 6-column grid starts at 1. Write the first four terms of the fifth column.", "steps": ["First row 1 to 6", "Fifth column starts 5", "5, 11, 17, 23"], "graph": G(6, hl=[4])}}],
   "cloze": {"text": "In a number grid, each {column} makes a sequence. Going down one row you add the number of {columns}, so every column has a constant {difference}.",
             "extra": ["row", "terms", "total"]},
   "mcqs": [
    {"q": "A number grid has 8 columns. What is the difference down each column?", "opts": ["+8", "+1", "+10", "+16"], "ans": "A",
     "why": ["✓ One whole row", "That's along a row", "Only a 10-column grid goes up by 10 each time", "That's two rows"], "notes": ""},
    {"q": "A 5-column grid starts at 1. Which number is directly below 12?", "opts": ["17", "13", "22", "60"], "ans": "A",
     "why": ["✓ 12 + 5", "That's next to it", "That's two rows down", "Multiplied by 5"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "A 6-column grid starts at 1. Write the next two terms of the column 2, 8, 14, …",
     "lines": ["2 → 8 → 14: the difference is +6", "the next two terms are 20 and 27"], "wrong": 1,
     "why": "The difference stays +6 all the way down: 14 + 6 = 20, then 20 + 6 = 26, not 27.",
     "fix": ["14 + 6 = 20", "20 + 6 = 26"],
     "graph": G(6, hl=[1]), "notes": "Constant difference: the same jump every time."}],
   "activity": {"title": "Columns in a number grid", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What number is at the top of the shaded column?", "a": "3"},
       {"q": "Use the diagram. What is the difference down the shaded column?", "a": "7"},
       {"q": "Use the diagram. What number is in the 5th row of the shaded column?", "a": "31"}],
     "yellow": [
       {"q": "A number grid has 9 columns and starts at 1. What is the difference down each column?", "a": "9"},
       {"q": "A 5-column grid starts at 1. What is the 6th term of the column that starts with 4?", "a": "29"},
       {"q": "A 10-column grid starts at 0. Which number is directly below 37?", "a": "47"}],
     "red": [
       {"q": "A number grid starts at 1. 23 is directly below 17. How many columns does it have?", "a": "6"},
       {"q": "A 4-column grid starts at 1. Is 50 in the same column as 2?", "a": "Yes: 50 − 2 = 48, a multiple of 4"},
       {"q": "A grid starting at 1 has a column 5, 12, 19, … What is the 10th term of that column?", "a": "68"}]},
    "graph": {"tier": "green", **G(7, hl=[2])}},
   "hinge": {"q": "A number grid starts at 1. One column is 3, 9, 15, … How many columns does the grid have?", "opts": ["6", "3", "9", "15"], "ans": "A", "fs": "26",
    "why": ["✓ The difference is the number of columns", "That's the first term", "That's the second term", "That's the third term"], "notes": ""}},
  {"short": "Shifted multiples", "title": "Shifted multiples", "los": "Objective 2", "sectionAnim": "shift",
   "concept": {"title": "Times tables, shifted",
    "points": ["In a grid starting at 1, the last column is a times table: 5, 10, 15, 20 in a 5-column grid.",
               "Every other column is that times table shifted: 3, 8, 13, 18 is the 5 times table shifted down 2.",
               "To make a sequence that goes up by 6 each time, use a 6-column grid and pick the right column."],
    "key": "A column = multiples of the difference, shifted",
    "graph": G(5, hl=[2, 4]),
    "notes": "5, 10, 15, 20 and 3, 8, 13, 18: each one is 2 less."},
   "pairs": [
    {"change": "describing a shift.",
     "method": {"title": "Shifted multiples", "steps": [["The difference tells you the times table.", "+5: the 5 times table"], ["Compare each term with the multiple.", "3 = 5 − 2, 8 = 10 − 2"], ["Describe the shift.", "the 5 times table shifted down 2"]]},
     "ido": {"q": "Describe 3, 8, 13, 18, … as shifted multiples.", "steps": ["+5: 5, 10, 15, 20", "Each term is 2 less", "The 5 times table − 2"], "graph": S([3, 8, 13, 18])},
     "wedo": {"q": "Describe 7, 11, 15, 19, … as shifted multiples.", "steps": ["+4: 4, 8, 12, 16", "Each term is 3 more", "The 4 times table + 3"], "graph": S([7, 11, 15, 19])}},
    {"change": "making a sequence.",
     "method": {"title": "Making a sequence in a grid", "steps": [["The difference tells you the number of columns.", "+6: 6 columns"], ["Find the first term in the grid.", "4 is in column 4"], ["Read down that column.", "4, 10, 16, 22, 28"]]},
     "ido": {"q": "Use a number grid to make a sequence that starts at 4 and goes up by 6 each time. Write the first 5 terms.", "steps": ["6 columns", "Column 4", "4, 10, 16, 22, 28"], "graph": G(6, hl=[3])},
     "wedo": {"q": "Use a number grid to make a sequence that starts at 2 and goes up by 7 each time. Write the first 5 terms.", "steps": ["7 columns", "Column 2", "2, 9, 16, 23, 30"], "graph": G(7, hl=[1])}},
    {"change": "is it in the sequence?",
     "method": {"title": "Is it in the column?", "steps": [["Find the difference.", "+8"], ["Subtract the first term.", "45 − 5 = 40"], ["Is that a multiple of the difference?", "40 = 5 × 8: yes"]]},
     "ido": {"q": "Is 45 in the sequence 5, 13, 21, 29, …? Explain.", "steps": ["+8", "45 − 5 = 40", "40 = 5 × 8: yes"], "graph": S([5, 13, 21, 29])},
     "wedo": {"q": "Is 50 in the sequence 4, 11, 18, 25, …? Explain.", "steps": ["+7", "50 − 4 = 46", "46 isn't a multiple of 7: no"], "graph": S([4, 11, 18, 25])}}],
   "cloze": {"text": "The sequence 3, 8, 13, 18 goes up by 5 each time, so it is the {5} times table {shifted} down by 2. To make a sequence that goes up by 6 each time, use a grid with 6 {columns}.",
             "extra": ["4", "added", "rows"]},
   "mcqs": [
    {"q": "Which describes 6, 10, 14, 18, …?", "opts": ["The 4 times table + 2", "The 6 times table + 4", "The 2 times table + 4", "The 4 times table − 2"], "ans": "A",
     "why": ["✓ 4, 8, 12, 16, each + 2", "The first term isn't the times table", "The difference is 4, not 2", "Each term is 2 more, not 2 less"], "notes": ""},
    {"q": "Which sequence is the 3 times table shifted down 1?", "opts": ["2, 5, 8, 11", "3, 6, 9, 12", "1, 4, 7, 10", "4, 7, 10, 13"], "ans": "A",
     "why": ["✓ 3 − 1, 6 − 1, 9 − 1", "That's the 3 times table itself", "Shifted down 2", "Shifted up 1"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Describe 9, 14, 19, 24, … as shifted multiples.",
     "lines": ["the difference is 5", "9 = 5 + 4", "so it is the 5 times table shifted up 9"], "wrong": 2,
     "why": "Compare each term with the matching multiple of 5: 9 is 5 + 4 and 14 is 10 + 4. It is the 5 times table shifted up 4, not 9.",
     "fix": ["9 = 5 + 4, 14 = 10 + 4", "the 5 times table + 4"],
     "graph": S([9, 14, 19, 24]), "notes": "The shift is the gap between the term and the multiple."}],
   "activity": {"title": "Shifted multiples", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The last column is which times table?", "a": "4"},
       {"q": "Use the diagram. Each number in the first column is how many less than the number at the end of its row?", "a": "3"},
       {"q": "Use the diagram. What is the 6th number in the first column?", "a": "21"}],
     "yellow": [
       {"q": "5, 12, 19, 26, … is which times table, shifted down by how much?", "a": "the 7 times table, shifted down 2"},
       {"q": "What is the 4th term of the 6 times table shifted up 5?", "a": "29"},
       {"q": "Is 47 in the sequence 2, 7, 12, 17, …?", "a": "Yes: 47 − 2 = 45 = 9 × 5"}],
     "red": [
       {"q": "A sequence is the 8 times table shifted down 3. What is its 10th term?", "a": "77"},
       {"q": "Two sequences: the 6 times table shifted up 1, and the 4 times table shifted up 1. What is the smallest number in both?", "a": "13"},
       {"q": "A 9-column grid starts at 1. Which column is 100 in?", "a": "1"}]},
    "graph": {"tier": "green", **G(4, hl=[0, 3])}},
   "problem": {"title": "Theatre seats",
    "context": "Seats in a theatre are numbered 1, 2, 3, … across each row, from left to right. Every row has 12 seats. Seat 1 is on the left end of row 1.",
    "question": "(a) What is the number of the seat on the left end of row 4? (b) The left-end seats are the 12 times table shifted down by how much? (c) Which row is seat 150 in?",
    "think": ["The seats make a 12-column number grid.", "The left ends are the first column.", "Row 13 starts at 12 × 12 + 1."],
    "graph": G(12, rows=4, hl=[0], aspect=2.2),
    "answer": ["(a) 1, 13, 25, 37: seat 37.", "(b) 12, 24, 36, 48 each shifted down 11.", "(c) Row 13 runs from 145 to 156, so seat 150 is in row 13."],
    "notes": "(c): 150 − 1 = 149 isn't a multiple of 12, so 150 isn't a left-end seat."},
   "hinge": {"q": "Which sequence is the 5 times table shifted up 3?", "opts": ["8, 13, 18, 23", "3, 8, 13, 18", "5, 8, 11, 14", "2, 7, 12, 17"], "ans": "A", "fs": "26",
    "why": ["✓ 5 + 3, 10 + 3, 15 + 3", "Started at 3, so shifted down 2", "Goes up by 3 each time", "Shifted down 3"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Write the next three terms down the shaded column.", "26, 32, 38",
        ["2, 8, 14, 20: +6", "20 + 6 = 26, + 6 = 32", "+ 6 = 38"],
        tw("Use the diagram. Write the next three terms down the shaded column.", "35, 43, 51", ["3, 11, 19, 27: +8", "27 + 8 = 35", "43, 51"], G(8, rows=4, hl=[2])), G(6, rows=4, hl=[1])),
   item("LO1", "Explain why the difference down every column of a 7-column grid is 7.", "Each row has 7 numbers, so going down one row adds 7.",
        ["7 numbers in a row", "Down one row: 7 numbers on", "So +7"],
        tw("Explain why the difference down a column of a 10-column grid is 10.", "Each row has 10 numbers, so going down one row adds 10.", ["10 in a row", "Down one row", "+10"])),
   item("LO2", "Describe 4, 9, 14, 19, … as shifted multiples.", "The 5 times table shifted down 1.",
        ["+5: 5, 10, 15, 20", "Each term is 1 less", "5 times table − 1"],
        tw("Describe 8, 11, 14, 17, … as shifted multiples.", "The 3 times table shifted up 5.", ["+3: 3, 6, 9, 12", "Each term 5 more", "3 times table + 5"])),
   item("LO2", "Write the first five terms of the 3 times table shifted up 2.", "5, 8, 11, 14, 17",
        ["3, 6, 9, 12, 15", "Add 2 to each", "5, 8, 11, 14, 17"],
        tw("Write the first five terms of the 4 times table shifted down 1.", "3, 7, 11, 15, 19", ["4, 8, 12, 16, 20", "Subtract 1", "3, 7, 11, 15, 19"])),
   item("LO1", "A number grid starting at 1 has 9 columns. Which number is directly below 23?", "32",
        ["Down one row: +9", "23 + 9", "32"],
        tw("A number grid starting at 1 has 11 columns. Which number is directly below 30?", "41", ["+11", "30 + 11", "41"]))],
  "silver": [
   item("LO1", "Use the diagram. The grid starts at 0. Find the 8th term of the shaded column.", "38",
        ["The column starts 3, +5", "7 more steps: 7 × 5 = 35", "3 + 35 = 38"],
        tw("Use the diagram. The grid starts at 0. Find the 8th term of the shaded column.", "46", ["Starts 4, +6", "7 × 6 = 42", "46"], G(6, rows=4, start=0, hl=[4])), G(5, rows=4, start=0, hl=[3])),
   item("LO2", "Is 64 in the sequence 4, 10, 16, 22, …? Explain.", "Yes: 64 − 4 = 60 = 10 × 6.",
        ["+6", "64 − 4 = 60", "60 = 10 × 6: yes"],
        tw("Is 75 in the sequence 3, 10, 17, …? Explain.", "No: 75 − 3 = 72, not a multiple of 7.", ["+7", "75 − 3 = 72", "Not a multiple of 7: no"])),
   item("LO2", "Which column of a 6-column grid starting at 1 is 50 in?", "Column 2",
        ["Multiples of 6 end each row", "48 is at the end of a row", "50 is 2 more: column 2"],
        tw("Which column of an 8-column grid starting at 1 is 70 in?", "Column 6", ["64 ends a row", "70 is 6 more", "Column 6"])),
   item("LO1", "A number grid starts at 1. 19 is directly above 30. How many columns does it have?", "11",
        ["Down one row adds the columns", "30 − 19 = 11", "11 columns"],
        tw("A number grid starts at 1. 27 is directly above 36. How many columns?", "9", ["36 − 27", "= 9", "9 columns"])),
   item("LO2", "What is the 20th term of the 5 times table shifted down 2?", "98",
        ["20th multiple: 100", "Shift down 2", "98"],
        tw("What is the 20th term of the 4 times table shifted up 3?", "83", ["80", "+3", "83"]))],
  "gold": [
   item("LO2", "Find the two numbers between 50 and 70 that are in both 3, 7, 11, 15, … and 3, 9, 15, 21, …", "51 and 63",
        ["Both contain 3 and 15", "They meet every 12 (4 and 6 both go into 12)", "3, 15, 27, 39, 51, 63"],
        tw("Find the two numbers between 30 and 60 in both 2, 7, 12, … and 2, 5, 8, …", "32 and 47", ["Both contain 2 and 17", "Every 15", "32 and 47"])),
   item("LO1", "A number grid has a column 6, 13, 20, … and 6 is in the 2nd column. What number does the grid start at?", "5",
        ["The difference is 7: 7 columns", "6 is in the 2nd column of the first row", "The first number is 5"],
        tw("A grid has a column 10, 19, 28, … with 10 in the 3rd column. What does it start at?", "8", ["9 columns", "10 is 3rd", "Starts at 8"])),
   item("LO2", "Explain why every number in the sequence 3, 8, 13, 18, … ends in 3 or 8.", "It is the 5 times table shifted down 2; multiples of 5 end in 0 or 5, so these end in 8 or 3.",
        ["5 times table − 2", "Multiples of 5 end in 0 or 5", "Take 2: they end in 8 or 3"],
        tw("Explain why no number in 2, 6, 10, 14, … is a multiple of 4.", "It is the 4 times table shifted down 2: always 2 less than a multiple of 4.", ["4 times table − 2", "2 less than a multiple of 4", "So never a multiple of 4"])),
   item("LO1", "A 7-column grid starts at 1. Which row and which column is 100 in?", "Row 15, column 2",
        ["14 rows end at 98", "99 starts row 15", "100: row 15, column 2"],
        tw("A 9-column grid starts at 1. Which row and column is 100 in?", "Row 12, column 1", ["11 rows end at 99", "100 starts row 12", "Column 1"])),
   item("LO2", "A sequence is the 6 times table shifted up 4. Which term is 100?", "The 16th term",
        ["100 − 4 = 96", "96 = 16 × 6", "The 16th term"],
        tw("A sequence is the 7 times table shifted down 5. Which term is 100?", "The 15th term", ["100 + 5 = 105", "105 = 15 × 7", "15th"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A number grid has 8 columns. What is the difference down each column?", "a": "8"},
           {"q": "Describe 6, 11, 16, 21, … as shifted multiples.", "a": "The 5 times table shifted up 1"}],
 "exitB": [{"q": "A 6-column grid starts at 1. Write the first four terms of the column that starts with 5.", "a": "5, 11, 17, 23"},
           {"q": "Write the first four terms of the 4 times table shifted down 3.", "a": "1, 5, 9, 13"}],
 "plenary": {"q": "Why does the number of columns tell you the difference down every column?",
   "follow": "Next lesson: tracking calculations.",
   "graph": G(5, hl=[2], arrows=True),
   "notes": "Each row holds that many numbers, so going down one row always adds that many. Next lesson: working out any term without counting down."},
}
save(Ld, "u1-l1")
