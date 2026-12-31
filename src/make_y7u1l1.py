# Builds y7-u1-l1.json: Year 7 Unit 1 Lesson 1, Base 10 – integers (place value and the role of 10; exchanging between columns)
import sys; sys.path.insert(0, "/home/claude/web/y7u1lib")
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

# ---------- checks ----------
def val(N, d): s = str(N); i = s.index(str(d)); return d * 10 ** (len(s) - 1 - i)    # value of the first d in N
def V(th=0, h=0, t=0, o=0): return th * 1000 + h * 100 + t * 10 + o
assert 7 * 1000 == 7000 and 4318 + 2756 == 7074 and round(48652, -3) == 49000 and 420 // 6 == 70                               # Do Now (KS2)
# cycle 1
assert val(4629, 6) == 600 and val(37105, 3) == 30000 and V(2, 0, 4, 7) == 2047 and V(1, 3, 0, 0) == 1300
assert val(4207, 4) // val(3415, 4) == 10 and 6000 // val(2068, 6) == 100
assert V(3, 4, 7, 2) == 3472 and val(28341, 8) == 8000 and V(4, 0, 9, 2) == 4092 and val(5382, 3) == 300 and val(1906, 9) == 900
assert val(342, 4) == 40 and V(0, 2, 3, 6) == 236 and val(7051, 7) == 7000 and V(5, 2, 0, 9) == 5209
assert val(46215, 6) == 6000 and 3000 + 400 + 7 == 3407 and str(572914)[1] == "7" and val(3840, 3) // val(1236, 3) == 100
assert int("".join(sorted("0528", reverse=True))) == 8520 and 2058 == min(int("".join(p)) for p in __import__("itertools").permutations("0528") if p[0] != "0")
assert 5000 // 50 == 100 and val(3208, 2) * 10 == 2000 and V(4, 12, 0, 3) == 5203
# cycle 2
assert V(0, 2, 14, 5) == V(0, 3, 4, 5) == 345 and V(1, 11, 6, 3) == 2163 and V(0, 3, 15, 2) == 452 and V(4, 12, 0, 17) == 5217
assert V(0, 4, 16, 2) == 562 and V(0, 12, 17, 5) == 1375
assert V(0, 3, 13, 6) == 436 and V(0, 3, 3, 16) == 346 and V(0, 4, 13, 6) == 536 and V(2, 13, 4, 0) == 3340 and V(0, 5, 17, 3) == 673
assert V(0, 0, 3, 13) == 43 and V(0, 2, 14, 5) == 345 and V(0, 4, 12, 8) == 528 and V(0, 0, 6, 15) == 75 and V(0, 3, 6, 12) == 372
assert V(0, 4, 16, 9) == 569 and V(2, 12, 0, 5) == 3205 and V(0, 5, 14, 3) == 643 and V(3, 11, 20, 0) == 4300
assert V(6, 10, 4, 2) == 7042 and V(6, 14, 0, 2) != 7042
assert 2340 // 10 == 234 and V(0, 9, 9, 12) == 1002 and 1000 // 10 == 100 and V(3, 25, 0, 4) == 5504 and 352 - 127 == 225 and V(0, 3, 4, 12) == 352
assert V(0, 2, 16, 5) == 365 and 2 + 16 + 5 == 23 and 20 * 10 + 20 * 1 < 365 and V(0, 3, 12, 7) == 427                                 # problem, hinge 2
# practice
assert [val(352, 5), val(5061, 5), val(25700, 5)] == [50, 5000, 5000] and [val(487, 8), val(8203, 8), val(18450, 8)] == [80, 8000, 8000]
assert V(6, 3, 0, 7) == 6307 and V(9, 0, 4, 2) == 9042 and V(7, 0, 3, 5) == 7035 and V(2, 6, 0, 1) == 2601
assert V(0, 3, 14, 2) == 442 and V(0, 5, 12, 6) == 626 and V(0, 3, 15, 6) == 456 and V(0, 3, 7, 12) == 382
assert 7000 // 70 == 100 and 40000 // 40 == 1000 and V(5, 2, 8, 0) == V(4, 12, 8, 0) == V(5, 1, 18, 0) == V(0, 52, 8, 0) == 5280 and V(3, 6, 1, 5) == V(2, 16, 1, 5) == V(3, 5, 11, 5) == 3615
assert V(4, 13, 0, 18) == 5318 and V(6, 15, 3, 21) == 7551 and (7310, 1037) == (int("7310"), int("1037")) and (9620, 2069) == (9620, 2069)
assert (4560 // 10, 4560 // 100) == (456, 45) and (7230 // 10, 7230 // 100) == (723, 72)
assert V(2, 17, 14, 9) == 3849 and V(1, 23, 16, 12) == 3472
assert [n for n in range(1000, 10000) if (s := str(n))[1] == "0" and int(s[0]) == 2 * int(s[3]) and int(s[2]) == int(s[3]) + 5 and sum(map(int, s)) == 13] == [4072]
assert [n for n in range(1000, 10000) if (s := str(n))[1] == "0" and int(s[0]) == 3 * int(s[3]) and int(s[2]) == int(s[3]) + 1 and sum(map(int, s)) == 11] == [6032]
assert V(3, 12, 10, 6) == 4306 and V(1, 9, 15, 1) == 2051
# exit
assert val(36120, 6) == 6000 and V(5, 0, 4, 9) == 5049 and V(0, 2, 13, 8) == 338 and V(0, 3, 17, 6) == 476 and val(14307, 4) == 4000 and V(8, 0, 1, 3) == 8013 and V(0, 4, 15, 2) == 552 and V(0, 4, 19, 3) == 593

Ld = {
 "id": "Y7-U1-L1", "unit": "Year 7 · Place value", "title": "Base 10 – integers",
 "objectives": [
  {"n": "1", "short": "Place value", "head": "Place value and the role of 10",
   "text": "I can say what each digit in an integer is worth, and explain why each column is worth 10 times the column to its right.",
   "pos": "Understand integer place value and the role of 10 in the decimal number system", "cycle": "Part 1"},
  {"n": "2", "short": "Exchange", "head": "Exchange between columns",
   "text": "I can exchange between columns and write an integer in different ways, such as 345 as 2 hundreds, 14 tens and 5 ones.",
   "pos": "Be able to exchange between columns and express integers in a variety of ways using a place value grid", "cycle": "Part 2"}],
 "timing": TIMING("place value and the role of 10", "exchanging between columns"), "pace": PACE,
 "resources": "Base 10 blocks or place value counters if you have them. Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Count in 10s and 100s", "remind": "Counting in tens: 10, 20, 30 … 100. Ten tens make 100.", "eg": "10 tens = 100; 10 hundreds = 1,000"},
  {"title": "Read large numbers", "remind": "Commas split a number into groups of three digits from the right.", "eg": "4,629 is four thousand, six hundred and twenty-nine"}],
 "explore": {"title": "the base 10 board",
  "intro": "Add blocks to the place value grid and exchange them: 1 of a column for 10 of the next, or 10 for 1 the other way. The board shows the number all the time. Work through the steps, then try free play.",
  "prompts": ["Make 234. How many of each block did you use?", "Exchange one hundred for ten tens. Did the number change?",
              "Make 345 using exactly 14 tens. How many hundreds do you need?", "Start at 999 and add one. What happens in each column?"]},
 "keywords": [KW["place value"], KW["digit"], KW["integer"], KW["exchange"], KW["partition"]],
 "doNow": [
  {"tag": "YESTERDAY · KS2 Year 6 Place value", "q": "What is the value of the 7 in 4,732,150?", "a": "700,000"},
  {"tag": "LAST WEEK · KS2 Year 6 Rounding", "q": "Round 48,652 to the nearest thousand.", "a": "49,000"},
  {"tag": "LAST MONTH · KS2 Year 6 Addition", "q": "Work out 4,318 + 2,756.", "a": "7,074"},
  {"tag": "LAST YEAR · KS2 Year 6 Multiplication and division", "q": "6 × 7 = 42. Use this to work out 420 ÷ 6.", "a": "70"}],
 "cycles": [
  {"short": "Place value", "title": "Place value and the role of 10", "los": "Objective 1", "sectionAnim": "role",
   "concept": {"title": "Ten of these make one of those",
    "points": ["Each column is worth 10 times the column to its right: 10 ones make a ten, 10 tens make a hundred and 10 hundreds make a thousand.",
               "A digit's value depends on its column. In 3,472 the 4 is in the hundreds column, so it is worth 4 hundreds: 400.",
               "A 0 holds a place. 2,047 has no hundreds, but the 0 keeps the 2 in the thousands column."],
    "key": "A digit's value is the digit times its column's value. One column to the left is worth 10 times as much.",
    "graph": B10({"th": 3, "h": 4, "t": 7, "o": 2}),
    "notes": "Ask: why do we never need a 10 in one column? Show 10 ones becoming 1 ten with real blocks if you have them."},
   "pairs": [
    {"change": "a bigger number and a different column.",
     "method": {"title": "Find the value of a digit", "steps": [["Find the digit's column: ones, tens, hundreds, thousands … counting from the right.", "6 is in the hundreds column"], ["Say how many of that column it is.", "6 hundreds"], ["Write its value.", "600"]]},
     "ido": {"q": "What is the value of the 6 in 4,629?", "steps": ["6 is in the hundreds column", "6 hundreds", "600"]},
     "wedo": {"q": "What is the value of the 3 in 37,105?", "steps": ["3 is in the ten thousands column", "3 ten thousands", "30,000"]}},
    {"change": "counters instead of blocks, and two empty columns.",
     "method": {"title": "Write the number in a place value grid", "steps": [["Count each column.", "2 thousands, 0 hundreds, 4 tens, 7 ones"], ["Write each digit in its column. An empty column gets a 0.", "2 0 4 7"], ["Read the number.", "2,047"]]},
     "ido": {"q": "Write the number shown in the place value grid.", "graph": B10({"th": 2, "h": 0, "t": 4, "o": 7}, digits=False), "steps": ["2 thousands, 0 hundreds, 4 tens, 7 ones", "2 0 4 7", "2,047: the 0 holds the hundreds place"]},
     "wedo": {"q": "Write the number shown in the place value grid.", "graph": B10({"th": 1, "h": 3, "t": 0, "o": 0}, counters=True, cols=["th", "h", "t", "o"], digits=False), "steps": ["1 thousand, 3 hundreds, 0 tens, 0 ones", "1 3 0 0", "1,300"]}},
    {"change": "two columns apart instead of one.",
     "method": {"title": "Compare the values of two digits", "steps": [["Write the value of each digit.", "4,000 and 400"], ["Count the columns between them: each one is × 10.", "1 column: × 10"], ["Say how many times greater.", "10 times"]]},
     "ido": {"q": "How many times greater is the value of the 4 in 4,207 than the value of the 4 in 3,415?", "steps": ["4,000 and 400", "one column apart", "10 times greater"]},
     "wedo": {"q": "How many times greater is the value of the 6 in 6,120 than the value of the 6 in 2,068?", "steps": ["6,000 and 60", "two columns apart: × 10 × 10", "100 times greater"]}}],
   "cloze": {"text": "Each column is worth {10} times the column to its right. In 5,382 the digit 3 is in the {hundreds} column, so its {value} is 300. In 4,056 the {0} holds the hundreds place. Ten {tens} make one hundred.",
             "extra": ["100", "ones", "digit"]},
   "mcqs": [
    {"q": "What is the value of the 8 in 28,341?", "opts": ["8,000", "800", "80,000", "8"], "ans": "A",
     "why": ["✓ the 8 is in the thousands column", "That's the hundreds column", "That's the ten thousands column", "That's just the digit, not its value"], "notes": "B and C count the columns wrongly from the right; D gives the digit."},
    {"q": "Which number is 4 thousands, 0 hundreds, 9 tens and 2 ones?", "opts": ["4,092", "492", "4,902", "40,092"], "ans": "A",
     "why": ["✓ the 0 holds the hundreds place", "The 0 was left out: this is 4 hundreds", "The 9 went into the hundreds column", "An extra 0: this is 40 thousands"], "notes": "B is the classic missing placeholder. Rehearse with a place value grid."}],
   "miscons": [
    {"who": "Leo", "task": "Write the number 3 thousands, 5 tens and 8 ones.",
     "lines": ["3 thousands, 5 tens, 8 ones", "Write the digits in order: 3, 5, 8", "So the number is 358", "Answer: 358"], "wrong": 1,
     "why": "There are no hundreds, so the hundreds column needs a 0 to hold its place. Writing 3, 5, 8 moves the 3 into the hundreds column. Lines 3 and 4 follow from this mistake.",
     "fix": ["3 thousands, 0 hundreds, 5 tens, 8 ones", "Digits in their columns: 3 0 5 8", "Answer: 3,058"], "notes": "Ask: how many hundreds are in 358? Is that what we were told?"}],
   "activity": {"title": "Value and place", "mins": 7,
    "tiers": {"green": [
       {"q": "What is the value of the 4 in 342? Which column is it in?", "a": "40: the 4 is in the tens column"},
       {"q": "Write the number shown in the place value grid.", "a": "236"},
       {"q": "How many tens make one hundred?", "a": "10"},
       {"q": "What is the value of the 7 in 7,051?", "a": "7,000"},
       {"q": "Write 5 thousands, 2 hundreds, 0 tens and 9 ones as a number.", "a": "5,209"}],
     "yellow": [
       {"q": "What is the value of the 6 in 46,215?", "a": "6,000"},
       {"q": "Write 3,000 + 400 + 7 as a number.", "a": "3,407: no tens, so a 0"},
       {"q": "Partition 8,036 into thousands, hundreds, tens and ones.", "a": "8,000 + 0 + 30 + 6"},
       {"q": "Which digit is in the ten thousands column of 572,914?", "a": "7"},
       {"q": "How many times greater is the value of the 3 in 3,840 than the 3 in 1,236?", "a": "100: 3,000 and 30"}],
     "red": [
       {"q": "Write the largest 4-digit number you can make with the digits 0, 5, 2 and 8.", "a": "8,520"},
       {"q": "Write the smallest 4-digit number you can make with the digits 0, 5, 2 and 8.", "a": "2,058: it can't start with 0"},
       {"q": "Mia says the first 5 in 5,050 is worth 10 times the second 5. Is she right? How many times is it?", "a": "No: 5,000 and 50, so 100 times"},
       {"q": "What is 10 times the value of the 2 in 3,208?", "a": "2,000: the 2 is worth 200"},
       {"q": "A number has 4 thousands, 12 hundreds and 3 ones. What is the number?", "a": "5,203: 12 hundreds is 1,200"}]},
    "graph": {"tier": "green", **B10({"h": 2, "t": 3, "o": 6}, digits=False)}},
   "hinge": {"q": "What is the value of the 9 in 1,906?", "opts": ["900", "9", "90", "9,000"], "ans": "A", "fs": "26",
    "why": ["✓ the 9 is in the hundreds column", "That's just the digit", "That's the tens column", "That's the thousands column"], "notes": "Reteach with a place value grid if more than a quarter miss it."}},
  {"short": "Exchange", "title": "Exchange between columns", "los": "Objective 2", "sectionAnim": "exchange",
   "concept": {"title": "Same number, different blocks",
    "points": ["You can exchange 1 in a column for 10 in the column to its right, or 10 in a column for 1 to its left. The number stays the same.",
               "345 is 3 hundreds, 4 tens and 5 ones. Exchange a hundred: 2 hundreds, 14 tens and 5 ones. That is still 200 + 140 + 5 = 345.",
               "To read a grid with more than 9 in a column, work out each column's value and add them."],
    "key": "Exchanging changes the blocks, not the number.",
    "graph": B10({"h": 3, "t": 14, "o": 5}, cross={"h": 1}, add={"t": 10}, digits=False),
    "notes": "Ask: is 2 hundreds, 14 tens and 5 ones a different number from 345? Why not?"},
   "pairs": [
    {"change": "thousands for hundreds instead of hundreds for tens.",
     "method": {"title": "Exchange 1 for 10", "steps": [["Take 1 from the column.", "3 hundreds → 2 hundreds"], ["Add 10 to the column on its right.", "4 tens → 14 tens"], ["Check the total hasn't changed.", "200 + 140 + 5 = 345"]]},
     "ido": {"q": "Exchange 1 hundred in 345 for tens. How many hundreds, tens and ones are there now?", "graph": B10({"h": 3, "t": 4, "o": 5}), "steps": ["2 hundreds", "14 tens", "5 ones: 200 + 140 + 5 = 345"]},
     "wedo": {"q": "Exchange 1 thousand in 2,163 for hundreds. How many thousands, hundreds, tens and ones are there now?", "steps": ["1 thousand", "11 hundreds", "6 tens and 3 ones: 1,000 + 1,100 + 60 + 3 = 2,163"]}},
    {"change": "thousands, and more than 9 ones.",
     "method": {"title": "Read a grid with more than 9 in a column", "steps": [["Work out each column's value.", "3 hundreds = 300, 15 tens = 150, 2 ones = 2"], ["Add the values.", "300 + 150 + 2"], ["Write the number.", "452"]]},
     "ido": {"q": "What number is 3 hundreds, 15 tens and 2 ones?", "graph": B10({"h": 3, "t": 15, "o": 2}), "steps": ["300, 150 and 2", "300 + 150 + 2", "452"]},
     "wedo": {"q": "What number is 4 thousands, 12 hundreds and 17 ones?", "steps": ["4,000, 1,200 and 17", "4,000 + 1,200 + 17", "5,217"]}},
    {"change": "a 4-digit number and more hundreds.",
     "method": {"title": "Write a number with a set number of blocks", "steps": [["Work out what the set blocks are worth.", "4 hundreds = 400"], ["Subtract to see what's left.", "562 − 400 = 162"], ["Write what's left in the columns to the right.", "16 tens and 2 ones"]]},
     "ido": {"q": "Write 562 using exactly 4 hundreds.", "steps": ["4 hundreds = 400", "562 − 400 = 162", "4 hundreds, 16 tens and 2 ones"]},
     "wedo": {"q": "Write 1,375 using exactly 12 hundreds.", "steps": ["12 hundreds = 1,200", "1,375 − 1,200 = 175", "12 hundreds, 17 tens and 5 ones"]}}],
   "cloze": {"text": "You can {exchange} 1 hundred for 10 {tens}. The blocks change, but the {number} stays the same. 2 hundreds, 14 tens and 5 ones is {345}. 1 hundred and 13 tens is {230}.",
             "extra": ["100", "ones", "354"]},
   "mcqs": [
    {"q": "Which is the same as 4 hundreds, 3 tens and 6 ones?", "opts": ["3 hundreds, 13 tens and 6 ones", "3 hundreds, 3 tens and 16 ones", "4 hundreds, 13 tens and 6 ones", "43 hundreds and 6 ones"], "ans": "A",
     "why": ["✓ 1 hundred exchanged for 10 tens", "300 + 30 + 16 = 346: a hundred went missing", "400 + 130 + 6 = 536: 10 tens added without taking a hundred", "43 hundreds is 4,300"], "notes": "B and C exchange only half: one side changes but not the other."},
    {"q": "What number is 2 thousands, 13 hundreds and 4 tens?", "opts": ["3,340", "2,134", "21,340", "2,340"], "ans": "A",
     "why": ["✓ 2,000 + 1,300 + 40", "The digits were written side by side", "13 hundreds is 1,300, not 13 squeezed into the middle", "The extra 10 hundreds went missing"], "notes": "B and C put 13 in one column. Ask: what is 13 hundreds worth?"}],
   "miscons": [
    {"who": "Ava", "task": "What number is 5 hundreds, 17 tens and 3 ones?",
     "lines": ["5 hundreds = 500", "17 tens = 17", "3 ones = 3", "500 + 17 + 3 = 520", "Answer: 520"], "wrong": 1,
     "why": "17 tens is 17 × 10 = 170, not 17. Lines 4 and 5 follow from this mistake.",
     "fix": ["17 tens = 170", "500 + 170 + 3 = 673", "Answer: 673"], "notes": "Ask: what is 1 ten worth? So what are 17 tens worth?"}],
   "activity": {"title": "Exchange", "mins": 7,
    "tiers": {"green": [
       {"q": "Exchange 1 ten for ones. 4 tens and 3 ones becomes 3 tens and how many ones?", "a": "13"},
       {"q": "Read the grid: work out 200 + 140 + 5.", "a": "345"},
       {"q": "Exchange 1 hundred in 528 for tens. How many tens are there now?", "a": "12"},
       {"q": "What number is 6 tens and 15 ones?", "a": "75: 60 + 15"},
       {"q": "372 = 3 hundreds, ? tens and 12 ones.", "a": "6: 300 + 60 + 12 = 372"}],
     "yellow": [
       {"q": "What number is 4 hundreds, 16 tens and 9 ones?", "a": "569: 400 + 160 + 9"},
       {"q": "Exchange 1 thousand in 3,205 for hundreds. How many hundreds are there now?", "a": "12"},
       {"q": "Write 643 using exactly 5 hundreds. How many tens and ones are there?", "a": "14 tens and 3 ones"},
       {"q": "What number is 3 thousands, 11 hundreds and 20 tens?", "a": "4,300: 3,000 + 1,100 + 200"},
       {"q": "Which is the same as 7,042: 6 thousands, 10 hundreds, 4 tens, 2 ones or 6 thousands, 14 hundreds, 2 ones?", "a": "6 thousands, 10 hundreds, 4 tens, 2 ones"}],
     "red": [
       {"q": "How many tens are there altogether in 2,340?", "a": "234"},
       {"q": "Leo has 9 hundreds, 9 tens and 12 ones. He says the number is 9,912. What is it really?", "a": "1,002: 900 + 90 + 12"},
       {"q": "1,000 is made only of tens. How many tens is that?", "a": "100"},
       {"q": "A number has 3 thousands, 25 hundreds, 0 tens and 4 ones. What is the number?", "a": "5,504: 25 hundreds is 2,500"},
       {"q": "Work out 352 − 127. Write 352 as 3 hundreds, 4 tens and 12 ones first.", "a": "225"}]},
    "graph": {"tier": "green", **B10({"h": 2, "t": 14, "o": 5})}},
   "problem": {"title": "The cash machine",
    "context": "A cash machine gives £100 notes, £10 notes and £1 coins. Sam needs exactly £365. The machine has only 2 £100 notes left, but plenty of £10 notes and £1 coins.",
    "question": "(a) What is the fewest notes and coins Sam can get, in total? (b) The machine can give at most 20 of each note or coin. Could it give Sam £365 with no £100 notes at all?",
    "think": ["What can the 2 £100 notes make? How much is left?", "Use as many £10 notes as you can for what's left, then £1 coins.", "For (b): what is the most you can get from 20 £10 notes and 20 £1 coins?"],
    "graph": B10({"h": 2, "t": 16, "o": 5}, counters=True),
    "answer": ["(a) 2 × £100 = £200, leaving £165: 16 × £10 and 5 × £1. That's 2 + 16 + 5 = 23 notes and coins. It's 365 as 2 hundreds, 16 tens and 5 ones.",
               "(b) No. With no £100 notes, the most is 20 × £10 + 20 × £1 = £220, which is less than £365. (It would need 36 £10 notes.)"],
    "notes": "The money is a place value grid: £365 as 2 hundreds, 16 tens and 5 ones."},
   "hinge": {"q": "Which number is 3 hundreds, 12 tens and 7 ones?", "opts": ["427", "3,127", "327", "4,207"], "ans": "A", "fs": "26",
    "why": ["✓ 300 + 120 + 7", "The digits were written side by side", "The extra 10 tens went missing", "12 tens is 120, not 1,200"], "notes": "Reteach with Ava's working if more than a quarter miss it."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write the value of the 5 in each number: 352, 5,061 and 25,700.", "50; 5,000; 5,000", ["352: tens, 50", "5,061: thousands, 5,000", "25,700: thousands, 5,000"],
        tw("Write the value of the 8 in each number: 487, 8,203 and 18,450.", "80; 8,000; 8,000", ["487: tens, 80", "8,203: thousands, 8,000", "18,450: thousands, 8,000"])),
   item("LO1", "Partition 6,307 into thousands, hundreds, tens and ones.", "6,000 + 300 + 0 + 7", ["6,000", "300", "0 tens and 7 ones"],
        tw("Partition 9,042 into thousands, hundreds, tens and ones.", "9,000 + 0 + 40 + 2", ["9,000", "0 hundreds", "40 + 2"])),
   item("LO1", "Write 7 thousands, 0 hundreds, 3 tens and 5 ones as a number.", "7,035", ["7 in the thousands column", "0 holds the hundreds place", "7,035"],
        tw("Write 2 thousands, 6 hundreds, 0 tens and 1 one as a number.", "2,601", ["2 thousands", "0 holds the tens place", "2,601"])),
   item("LO2", "What number does Grid 1 show?", "442: 300 + 140 + 2", ["3 hundreds = 300", "14 tens = 140", "300 + 140 + 2 = 442"],
        tw("What number is 5 hundreds, 12 tens and 6 ones?", "626: 500 + 120 + 6", ["500", "12 tens = 120", "626"]), graph=B10({"h": 3, "t": 14, "o": 2})),
   item("LO2", "Exchange 1 hundred in 456 for tens. Write the new number of hundreds, tens and ones.", "3 hundreds, 15 tens, 6 ones", ["3 hundreds", "15 tens", "6 ones"],
        tw("Exchange 1 ten in 382 for ones. Write the new number of hundreds, tens and ones.", "3 hundreds, 7 tens, 12 ones", ["3 hundreds", "7 tens", "12 ones"]))],
  "silver": [
   item("LO1", "How many times greater is the value of the 7 in 7,240 than the value of the 7 in 3,571?", "100 times: 7,000 and 70", ["7,000", "70", "100 times"],
        tw("How many times greater is the value of the 4 in 41,300 than the value of the 4 in 2,045?", "1,000 times: 40,000 and 40", ["40,000", "40", "1,000 times"])),
   item("LO2", "Write 5,280 in three different ways using thousands, hundreds, tens and ones.", "For example 5 thousands, 2 hundreds, 8 tens; 4 thousands, 12 hundreds, 8 tens; 52 hundreds, 8 tens", ["The usual way: 5, 2, 8, 0", "One exchange, e.g. 4 thousands, 12 hundreds, 8 tens", "Another, e.g. 52 hundreds and 8 tens"],
        tw("Write 3,615 in three different ways using thousands, hundreds, tens and ones.", "For example 3, 6, 1, 5; 2 thousands, 16 hundreds, 1 ten, 5 ones; 3 thousands, 5 hundreds, 11 tens, 5 ones", ["The usual way", "One exchange", "Another exchange"])),
   item("LO2", "What number does Grid 2 show?", "5,318: 4,000 + 1,300 + 18", ["4 thousands = 4,000", "13 hundreds = 1,300", "4,000 + 1,300 + 18 = 5,318"],
        tw("What number is 6 thousands, 15 hundreds, 3 tens and 21 ones?", "7,551", ["6,000 + 1,500", "30 + 21", "7,551"]), graph=B10({"th": 4, "h": 13, "t": 0, "o": 18}, counters=True)),
   item("LO1", "Use the digits 3, 0, 7 and 1 once each. Write the largest and the smallest 4-digit numbers.", "7,310 and 1,037", ["Largest: biggest digit first", "7,310", "Smallest can't start with 0: 1,037"],
        tw("Use the digits 6, 0, 2 and 9 once each. Write the largest and the smallest 4-digit numbers.", "9,620 and 2,069", ["9,620", "Smallest can't start with 0", "2,069"])),
   item("LO2", "How many tens are there in 4,560? How many whole hundreds?", "456 tens; 45 hundreds", ["4,560 ÷ 10", "456 tens", "45 whole hundreds (and 6 tens over)"],
        tw("How many tens are there in 7,230? How many whole hundreds?", "723 tens; 72 hundreds", ["7,230 ÷ 10", "723 tens", "72 whole hundreds"]))],
  "gold": [
   item("LO2", "Write 1,000 as hundreds, as tens and as ones.", "10 hundreds, 100 tens, 1,000 ones", ["10 hundreds", "100 tens", "1,000 ones"],
        tw("Write 10,000 as thousands, as hundreds and as tens.", "10 thousands, 100 hundreds, 1,000 tens", ["10 thousands", "100 hundreds", "1,000 tens"])),
   item("LO2", "A number has 2 thousands, 17 hundreds, 14 tens and 9 ones. Write it the usual way.", "3,849: 2,000 + 1,700 + 140 + 9", ["2,000 + 1,700", "+ 140 + 9", "3,849"],
        tw("A number has 1 thousand, 23 hundreds, 16 tens and 12 ones. Write it the usual way.", "3,472: 1,000 + 2,300 + 160 + 12", ["1,000 + 2,300", "+ 160 + 12", "3,472"])),
   item("LO1", "I am a 4-digit number. My hundreds digit is 0. My thousands digit is double my ones digit. My tens digit is 5 more than my ones digit. My digits add up to 13. What am I?", "4,072", ["Try ones digits: 1, 2, …", "Ones 2: thousands 4, tens 7", "4 + 0 + 7 + 2 = 13: 4,072"],
        tw("I am a 4-digit number. My hundreds digit is 0. My thousands digit is three times my ones digit. My tens digit is 1 more than my ones digit. My digits add up to 11. What am I?", "6,032", ["Try ones digits", "Ones 2: thousands 6, tens 3", "6,032"])),
   item("LO2", "Ben exchanges 1 thousand in 4,306 for hundreds, then 1 of those hundreds for tens. How many thousands, hundreds, tens and ones does he have now?", "3 thousands, 12 hundreds, 10 tens, 6 ones", ["After the first exchange: 3, 13, 0, 6", "After the second: 3, 12, 10, 6", "Check: 3,000 + 1,200 + 100 + 6 = 4,306"],
        tw("Ben exchanges 1 thousand in 2,051 for hundreds, then 1 of those hundreds for tens. How many thousands, hundreds, tens and ones does he have now?", "1 thousand, 9 hundreds, 15 tens, 1 one", ["1, 10, 5, 1", "1, 9, 15, 1", "Check: 2,051"])),
   item("LO1", "Explain why the 0 in 4,056 matters. What would the number be without it?", "456: without the 0 the 4 moves into the hundreds column, so the number is about 10 times smaller", ["The 0 holds the hundreds place", "Without it: 456", "The 4 drops from 4,000 to 400"],
        tw("Explain why the 0 in 30,812 matters. What would the number be without it?", "3,812: the 3 drops from ten thousands to thousands", ["The 0 holds the thousands place", "Without it: 3,812", "The 3 drops from 30,000 to 3,000"]))]},
 "exitWritten": True,
 "exitA": [{"q": "What is the value of the 6 in 36,120? Write 5 thousands, 0 hundreds, 4 tens and 9 ones as a number.", "a": "6,000. 5,049"},
           {"q": "What number is 2 hundreds, 13 tens and 8 ones? Write 476 using exactly 3 hundreds.", "a": "338. 3 hundreds, 17 tens and 6 ones"}],
 "exitB": [{"q": "What is the value of the 4 in 14,307? Write 8 thousands, 0 hundreds, 1 ten and 3 ones as a number.", "a": "4,000. 8,013"},
           {"q": "What number is 4 hundreds, 15 tens and 2 ones? Write 593 using exactly 4 hundreds.", "a": "552. 4 hundreds, 19 tens and 3 ones"}],
 "plenary": {"q": "Why do we only ever need the digits 0 to 9 in a column?",
   "follow": "Next lesson: column addition and subtraction, where exchanging is what happens when you carry or borrow.",
   "graph": B10({"t": 1, "o": 10}, cols=["h", "t", "o"]),
   "notes": "Ten of anything in a column can be exchanged for 1 in the next column to the left, so a column never needs more than 9."},
}
save(Ld, "y7-u1-l1")
