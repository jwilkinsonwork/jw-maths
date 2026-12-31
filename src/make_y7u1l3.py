# Builds y7-u1-l3.json: Year 7 Unit 1 Lesson 3, Base 10 – decimals (decimal place value and exchanging; adding and subtracting decimals in columns)
import sys; sys.path.insert(0, "/home/claude/web/y7u1lib")
from common import *
from kw import KW
from decimal import Decimal as D
from itertools import permutations

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks ----------
def val(num, digit):  # the value of a digit that appears once in a decimal written as a string
    assert num.count(digit) == 1, num
    i, p = num.index(digit), num.find(".")
    p = len(num) if p < 0 else p
    e = p - i - 1 if i < p else p - i
    return D(digit) * D(10) ** e
def grid(**c): return sum(D(c.get(k, 0)) * D(v) for k, v in (("th", "10"), ("h", "1"), ("t", "0.1"), ("o", "0.01")))
def right(a, b):  # the right-hand digits lined up (decimal points ignored), then the point put back after the shorter number's places
    da = len(a.split(".")[1]) if "." in a else 0; db = len(b.split(".")[1]) if "." in b else 0
    return int(a.replace(".", "")), int(b.replace(".", "")), min(da, db)
assert D(5003) - D(2467) == 2536 and 400 + 130 + 2 == 532 and D(7) / 10 == D("0.7") and round(3648, -2) == 3600                                       # Do Now
# cycle 1
assert grid(h=2, t=3, o=5) == D("2.35") == grid(h=1, t=13, o=5) == grid(t=23, o=5) and grid(t=3, o=12) == D("0.42") and D("0.99") + D("0.01") == 1
assert val("4.736", "3") == D("0.03") and val("12.084", "8") == D("0.08") and grid(h=3, o=7) == D("3.07") and grid(h=4, t=12, o=6) == D("5.26")
assert val("7.248", "4") == D("0.04") and val("7.248", "2") == D("0.2") and val("7.248", "8") == D("0.008")
assert grid(h=4, t=13, o=2) == D("5.32")
assert val("3.64", "6") == D("0.6") and grid(h=2, t=4, o=7) == D("2.47") and val("12.358", "5") == D("0.05") and grid(h=7, o=3) == D("7.03")
assert val("40.519", "9") == D("0.009") and 20 + 3 + D("0.05") + D("0.007") == D("23.057") and 6 + 0 + D("0.09") + D("0.004") == D("6.094") and val("4.25", "4") / D("0.04") == 100
assert max(D(f"{p[0]}{p[1]}.{p[2]}{p[3]}") for p in permutations("2580") if p[0] != "0") == D("85.20")
assert D("0.7") * 100 == 70 > 25 and grid(h=3, t=15, o=12) == D("4.62") and val("2.369", "6") * 10 == D("0.6") and D("4.3") * 100 == 430
assert grid(h=2, t=14, o=3) == D("3.43")                                                                                                                # hinge 1
# cycle 2
assert D("4.75") + D("2.6") == D("7.35") and D("12.48") + D("3.9") == D("16.38") and D("6.4") - D("2.57") == D("3.83") and D("9.3") - D("4.86") == D("4.44")
assert 7 - D("2.35") == D("4.65") and 10 - D("3.72") == D("6.28")
assert D("3.6") + D("2.45") == D("6.05") and D("0.36") + D("2.45") == D("2.81") and 5 - D("1.8") == D("3.2") and D("1.8") - D("0.5") == D("1.3")
assert right("12.5", "3.47")[:2] == (125, 347) and 125 + 347 == 472 and D("12.5") + D("3.47") == D("15.97")
assert D("3.4") + D("2.5") == D("5.9") and D("4.7") + D("2.8") == D("7.5") and D("5.36") + D("2.47") == D("7.83") and D("8.6") - D("3.4") == D("5.2")
assert D("6.75") + D("3.8") == D("10.55") and D("14.3") + D("5.68") == D("19.98") and D("7.42") - D("3.65") == D("3.77") and D("9.2") - D("4.57") == D("4.63") and 6 - D("2.48") == D("3.52")
assert [d for d in range(10) if D(f"3.{d}6") + D("2.57") == D("6.23")] == [6] and D("1.56") + D("2.38") == D("3.94") and D("15.6") + D("2.38") == D("17.98")
assert 3 - D("1.45") == D("1.55") and 10 - D("4.37") == D("5.63") and D("2.5") + D("3.75") + D("0.8") == D("7.05")
assert 8 - D("3.26") == D("4.74")                                                                                                                       # hinge 2
assert D("12.85") + D("13.4") + D("12.97") + D("13.08") == D("52.30") and D("52.6") - D("52.3") == D("0.3")                                              # problem
# practice
assert val("25.673", "7") == D("0.07") and val("3.592", "9") == D("0.09") and 6 + D("0.4") + D("0.03") == D("6.43") and 8 + D("0.05") == D("8.05")
assert D("5.67") + D("2.85") == D("8.52") and D("3.48") + D("4.76") == D("8.24") and grid(h=3, t=12, o=4) == D("4.24") and grid(h=2, t=13, o=5) == D("3.35")
assert D("7.3") - D("2.86") == D("4.44") and D("9.1") - D("3.75") == D("5.35")
assert grid(t=56, o=2) == D("5.62") and grid(t=30, o=8) == D("3.08") and D("12.6") + D("4.75") + D("0.9") == D("18.25") and D("8.45") + D("13.7") + D("0.6") == D("22.75")
assert grid(h=1, t=16, o=23) == D("2.83") and grid(h=1, t=17, o=14) == D("2.84") and 9 - D("4.35") == D("4.65") and 6 - D("2.7") == D("3.3")
assert 10 - D("3.68") == D("6.32") and 10 - D("5.47") == D("4.53")
def closest(ds, t): return min((abs(D(s) - t), D(s)) for p in permutations(ds) for i in range(1, 4) for s in ["".join(p[:i]) + "." + "".join(p[i:])] if not (s[0] == "0" and s[1] != "."))[1]
assert closest("3075", 5) == D("5.037") and closest("2096", 6) == D("6.029")
assert D(6) / D("0.06") == 100 and D(30) / D("0.03") == 1000 and 10 - D("3.45") - D("2.8") == D("3.75") and 12 - D("4.65") - D("5.9") == D("1.45")
def mintot(ds): return min(D(f"{p[0]}.{p[1]}{p[2]}") + D(f"{p[3]}.{p[4]}{p[5]}") for p in permutations(ds))
assert mintot("123456") == D("3.81") == D("1.35") + D("2.46") and mintot("234567") == D("6.03") == D("2.46") + D("3.57")
# exit
assert grid(h=2, t=15, o=3) == D("3.53") and 7 - D("2.64") == D("4.36") and grid(h=4, t=12, o=7) == D("5.27") and 9 - D("3.58") == D("5.42")
assert VALD({"h": 2, "t": 3, "o": 5}) == 2.35

Ld = {
 "id": "Y7-U1-L3", "unit": "Year 7 · Place value", "title": "Base 10 – decimals",
 "objectives": [
  {"n": "1", "short": "Decimal place value", "head": "Understand decimal place value",
   "text": "I can give the value of any digit in a decimal, and write a decimal in different ways by exchanging between columns: 2.35 is 2 ones, 3 tenths and 5 hundredths, or 23 tenths and 5 hundredths.",
   "pos": "Understand decimal place value; be able to exchange between columns; be able to express decimals in a variety of ways using a place-value grid", "cycle": "Part 1"},
  {"n": "2", "short": "Adding and subtracting decimals", "head": "Add and subtract decimals in columns",
   "text": "I can add and subtract decimals in columns, lining up the decimal points and filling gaps with zeros.",
   "pos": "Be able to perform subtraction and addition calculations with decimals; experience connecting representations of integers and decimals", "cycle": "Part 2"}],
 "timing": TIMING("decimal place value and exchanging", "adding and subtracting decimals"), "pace": PACE,
 "resources": "Base 10 blocks if you have them (use a flat as 1 whole). Squared paper for lining up columns. Exit ticket B slips.",
 "prereq": [
  {"title": "Tenths as fractions", "remind": "A tenth is 1 whole split into 10 equal parts.", "eg": "3/10 = 0.3"},
  {"title": "Exchanging in a place value grid", "remind": "1 in a column is worth 10 in the column to its right.", "eg": "1 hundred = 10 tens; 1 ten = 10 ones"}],
 "explore": {"title": "the decimal base 10 board",
  "intro": "Here a flat is 1 whole, so a rod is a tenth and a small cube is a hundredth. Use the buttons to make decimals, and exchange 1 for 10 (or 10 for 1) to show the same number in different ways. Work through the steps, then try your own.",
  "prompts": ["2.35: what is the 5 worth? How do you know?", "Exchange a one for tenths: why is it still 2.35?",
              "0.42 with exactly 12 hundredths: how many tenths?", "0.99 + 0.01: why does it become 1?"]},
 "keywords": [KW["decimal"], KW["decimal point"], KW["tenth"], KW["hundredth"], KW["thousandth"]],
 "doNow": [
  {"tag": "YESTERDAY · Y7 U1 L2 Addition and subtraction", "q": "Work out 5,003 − 2,467.", "a": "2,536"},
  {"tag": "LAST WEEK · Y7 U1 L1 Base 10 – integers", "q": "What number is 4 hundreds, 13 tens and 2 ones?", "a": "532: 400 + 130 + 2"},
  {"tag": "LAST MONTH · KS2 Year 6 Decimals", "q": "Write 7/10 as a decimal.", "a": "0.7"},
  {"tag": "LAST YEAR · KS2 Year 6 Rounding", "q": "Round 3,648 to the nearest hundred.", "a": "3,600"}],
 "cycles": [
  {"short": "Decimal place value", "title": "Understand decimal place value", "los": "Objective 1", "sectionAnim": "tenths",
   "concept": {"title": "Columns after the point",
    "points": ["The columns after the decimal point are tenths, hundredths and thousandths.",
               "Each column is worth 10 times the column to its right, just as with whole numbers. 1 one = 10 tenths and 1 tenth = 10 hundredths.",
               "2.35 is 2 ones, 3 tenths and 5 hundredths: 2 + 0.3 + 0.05. It is also 23 tenths and 5 hundredths, or 235 hundredths."],
    "key": "The decimal point sits between the ones and the tenths. One column to the right, a digit is worth 10 times less.",
    "graph": B10({"h": 2, "t": 3, "o": 5}, dec=True),
    "notes": "Use a flat as 1 whole: then a rod is a tenth and a small cube is a hundredth. Ask: how many rods make a flat? How many cubes make a rod?"},
   "pairs": [
    {"change": "a 0 in the tenths.",
     "method": {"title": "Find the value of a digit in a decimal", "steps": [["Name the columns after the point: tenths, hundredths, thousandths.", "4.736: 7 tenths, 3 hundredths, 6 thousandths"], ["Find the digit's column.", "the 3 is in the hundredths"], ["Write its value as a decimal.", "0.03"]]},
     "ido": {"q": "What is the value of the 3 in 4.736?", "graph": {"pvc": {"num": "4.736", "focus": 3}}, "steps": ["ones . tenths, hundredths, thousandths", "the 3 is in the hundredths column", "3 hundredths", "0.03"]},
     "wedo": {"q": "What is the value of the 8 in 12.084?", "steps": ["the 0 holds the tenths", "the 8 is in the hundredths column", "8 hundredths", "0.08"]}},
    {"change": "words instead of a grid.",
     "method": {"title": "Write a decimal from a place value grid", "steps": [["Count each column.", "3 ones, 0 tenths, 7 hundredths"], ["Write the digits in order, with the point after the ones.", "3 . 0 7"], ["An empty column gets a 0.", "3.07"]]},
     "ido": {"q": "Write the number shown in the grid.", "graph": B10({"h": 3, "o": 7}, dec=True, digits=False), "steps": ["3 ones, 0 tenths, 7 hundredths", "the tenths column is empty: write 0", "3.07"]},
     "wedo": {"q": "Write 5 ones and 4 hundredths as a decimal.", "steps": ["5 ones, 0 tenths, 4 hundredths", "a 0 holds the tenths", "5.04"]}},
    {"change": "build the number from the columns.",
     "method": {"title": "Exchange between columns", "steps": [["1 one = 10 tenths; 1 tenth = 10 hundredths.", "1 = 10 × 0.1; 0.1 = 10 × 0.01"], ["Exchange 1 from a column for 10 in the column to its right.", "2.35 → 1 one, 13 tenths, 5 hundredths"], ["The number doesn't change.", "1 + 1.3 + 0.05 = 2.35"]]},
     "ido": {"q": "Write 2.35 using exactly 1 one. How many tenths and hundredths?", "steps": ["exchange 1 one for 10 tenths", "3 + 10 = 13 tenths", "1 one, 13 tenths, 5 hundredths", "1 + 1.3 + 0.05 = 2.35"]},
     "wedo": {"q": "What number is 4 ones, 12 tenths and 6 hundredths?", "steps": ["12 tenths = 1.2", "4 + 1.2 + 0.06", "5.26"]}}],
   "cloze": {"text": "The first column after the decimal point is {tenths}. 1 tenth is worth 10 {hundredths}. In 3.07 the 0 is a {placeholder}: it keeps the 7 in the hundredths. 2.35 is 2 {ones}, 3 tenths and 5 hundredths, or 23 tenths and {5} hundredths.",
             "extra": ["tens", "hundreds", "35"]},
   "mcqs": [
    {"q": "What is the value of the 4 in 7.248?", "opts": ["0.04", "0.4", "40", "0.004"], "ans": "A",
     "why": ["✓ the 4 is in the hundredths column", "That's 4 tenths: the 2 is in the tenths", "That's 4 tens: the 4 is after the point", "That's 4 thousandths: the 8 is in the thousandths"], "notes": "B and D count the columns wrongly; C mixes up hundreds and hundredths."},
    {"q": "Which number is 3 ones and 6 hundredths?", "opts": ["3.06", "3.6", "3.006", "0.36"], "ans": "A",
     "why": ["✓ a 0 holds the tenths", "That's 3 ones and 6 tenths", "That's 3 ones and 6 thousandths", "That's 36 hundredths"], "notes": "B drops the placeholder 0."}],
   "miscons": [
    {"who": "Kai", "task": "Write 4 ones, 13 tenths and 2 hundredths as a decimal.",
     "lines": ["4 ones: write 4", "13 tenths: write 13 after the point", "2 hundredths: write 2", "Answer: 4.132"], "wrong": 1,
     "why": "13 tenths is more than 9, so it can't go in one column. 13 tenths = 1 one and 3 tenths: exchange 10 tenths for 1 one. Line 4 follows from this mistake.",
     "fix": ["4 ones: 4", "13 tenths = 1.3", "2 hundredths = 0.02", "Answer: 4 + 1.3 + 0.02 = 5.32"], "notes": "Ask: is 4.132 sensible? 13 tenths on its own is more than 1, so the answer must be more than 5."}],
   "activity": {"title": "Decimal place value", "mins": 7,
    "tiers": {"green": [
       {"q": "What is the value of the 6 in 3.64?", "a": "0.6: 6 tenths"},
       {"q": "Write the number shown in the place value grid.", "a": "2.47"},
       {"q": "How many hundredths make one tenth?", "a": "10"},
       {"q": "What is the value of the 5 in 12.358?", "a": "0.05: 5 hundredths"},
       {"q": "Write 7 ones and 3 hundredths as a decimal.", "a": "7.03: a 0 holds the tenths"}],
     "yellow": [
       {"q": "What is the value of the 9 in 40.519?", "a": "0.009: 9 thousandths"},
       {"q": "Write 20 + 3 + 0.05 + 0.007 as a decimal.", "a": "23.057: a 0 holds the tenths"},
       {"q": "Partition 6.094 into ones, tenths, hundredths and thousandths.", "a": "6 + 0 + 0.09 + 0.004"},
       {"q": "Which digit is in the hundredths column of 51.273?", "a": "7"},
       {"q": "How many times greater is the value of the 4 in 4.25 than the 4 in 2.54?", "a": "100: 4 and 0.04"}],
     "red": [
       {"q": "Use the digits 2, 5, 8 and 0 once each to make the largest number with two decimal places.", "a": "85.20"},
       {"q": "Mia says 0.25 is bigger than 0.7 because 25 is bigger than 7. Is she right? How many hundredths is 0.7?", "a": "No: 0.7 is 70 hundredths, and 70 is bigger than 25"},
       {"q": "A number has 3 ones, 15 tenths and 12 hundredths. What is the number?", "a": "4.62: 3 + 1.5 + 0.12"},
       {"q": "What is 10 times the value of the 6 in 2.369?", "a": "0.6: the 6 is worth 0.06"},
       {"q": "How many hundredths are there altogether in 4.3?", "a": "430"}]},
    "graph": {"tier": "green", **B10({"h": 2, "t": 4, "o": 7}, dec=True, digits=False)}},
   "hinge": {"q": "What number is 2 ones, 14 tenths and 3 hundredths?", "opts": ["3.43", "2.143", "21.43", "2.43"], "ans": "A", "fs": "26",
    "why": ["✓ 14 tenths = 1.4, so 2 + 1.4 + 0.03", "The 14 tenths were squeezed into one column", "The 2 and the 14 were written side by side", "The 10 tenths were dropped instead of exchanged"], "notes": "Reteach with Kai's working, or with blocks, if more than a quarter miss it."}},
  {"short": "Adding and subtracting decimals", "title": "Add and subtract decimals in columns", "los": "Objective 2", "sectionAnim": "align",
   "concept": {"title": "Line up the points",
    "points": ["Write the numbers in columns with the decimal points lined up, so tenths are under tenths and hundredths under hundredths.",
               "Fill any gaps after the point with zeros, then add or subtract exactly as with whole numbers, exchanging when you need to.",
               "4.75 + 2.6: write 2.6 as 2.60. 5 + 0 = 5; 7 + 6 = 13 tenths: write 3, carry 1. 4 + 2 + 1 = 7. So 7.35."],
    "key": "Line up the decimal points, not the right-hand digits. The point in the answer goes straight below.",
    "graph": COLM("4.75", "2.6", "+"),
    "notes": "Show it with blocks: 13 tenths become 1 one and 3 tenths. It's the same exchange as with whole numbers."},
   "pairs": [
    {"change": "a 2-digit whole number part.",
     "method": {"title": "Add decimals", "steps": [["Line up the decimal points.", "4.75 over 2.6"], ["Fill the gaps with 0.", "2.6 → 2.60"], ["Add from the right, exchanging at 10.", "5 + 0 = 5; 7 + 6 = 13: write 3, carry 1"], ["Put the point in line.", "4 + 2 + 1 = 7: 7.35"]]},
     "ido": {"q": "Work out 4.75 + 2.6.", "steps": ["2.6 = 2.60", "5 + 0 = 5", "7 + 6 = 13: write 3, carry 1", "4 + 2 + 1 = 7: 7.35"]},
     "wedo": {"q": "Work out 12.48 + 3.9.", "steps": ["3.9 = 3.90", "8 + 0 = 8", "4 + 9 = 13: write 3, carry 1", "2 + 3 + 1 = 6, then 1: 16.38"]}},
    {"change": "two exchanges again, with different digits.",
     "method": {"title": "Subtract decimals", "steps": [["Line up the points and fill the gaps with 0.", "6.4 → 6.40"], ["Subtract from the right, exchanging when the top digit is too small.", "0 − 7: exchange a tenth"], ["Put the point in line.", "6.40 − 2.57 = 3.83"]]},
     "ido": {"q": "Work out 6.4 − 2.57.", "steps": ["6.4 = 6.40", "0 − 7: exchange a tenth, 10 − 7 = 3", "3 − 5: exchange a one, 13 − 5 = 8", "5 − 2 = 3: 3.83"]},
     "wedo": {"q": "Work out 9.3 − 4.86.", "steps": ["9.3 = 9.30", "exchange a tenth: 10 − 6 = 4", "exchange a one: 12 − 8 = 4", "8 − 4 = 4: 4.44"]}},
    {"change": "a 2-digit whole number.",
     "method": {"title": "Subtract a decimal from a whole number", "steps": [["A whole number has a point after the ones.", "7 = 7.00"], ["Line up the points and fill with zeros.", "7.00 − 2.35"], ["Exchange across the zeros, then subtract.", "6 ones, 9 tenths, 10 hundredths: 4.65"]]},
     "ido": {"q": "Work out 7 − 2.35.", "graph": COLM("7", "2.35", "−", done=0), "steps": ["7 = 7.00", "exchange across both zeros: 6 ones, 9 tenths, 10 hundredths", "10 − 5 = 5, 9 − 3 = 6, 6 − 2 = 4", "4.65"]},
     "wedo": {"q": "Work out 10 − 3.72.", "steps": ["10 = 10.00", "exchange across the zeros: 9 ones, 9 tenths, 10 hundredths", "10 − 2 = 8, 9 − 7 = 2, 9 − 3 = 6", "6.28"]}}],
   "cloze": {"text": "Line up the decimal {points}, not the right-hand digits. Fill gaps after the point with {zeros}. In 4.75 + 2.6 the tenths make 13, so write 3 and {carry} 1. To work out 7 − 2.35, write 7 as {7.00}. The point in the answer goes straight {below}.",
             "extra": ["digits", "above", "7.0"]},
   "mcqs": [
    {"q": "Work out 3.6 + 2.45.", "opts": ["6.05", "2.81", "5.105", "6.5"], "ans": "A",
     "why": ["✓ 3.60 + 2.45: 10 tenths make a one", "The right-hand digits were lined up: 0.36 + 2.45", "10 tenths were written in one column", "The placeholder 0 in the tenths was dropped"], "notes": "B lines up the right-hand digits; D drops the 0."},
    {"q": "Work out 5 − 1.8.", "opts": ["3.2", "4.8", "4.2", "1.3"], "ans": "A",
     "why": ["✓ 5 = 5.0: exchange a one for 10 tenths", "The 0.8 wasn't taken away", "A one was exchanged but not taken off the ones", "5 was lined up as 0.5"], "notes": "Write the whole number with its point and zeros first: 5.0."}],
   "miscons": [
    {"who": "Zara", "task": "Work out 12.5 + 3.47.",
     "lines": ["Line up the right-hand digits: 5 over 7", "5 + 7 = 12: write 2, carry 1", "2 + 4 + 1 = 7, then 1 + 3 = 4", "Answer: 4.72"], "wrong": 0,
     "why": "Line up the decimal points, not the right-hand digits: the 5 is tenths and the 7 is hundredths. Write 12.5 as 12.50. Lines 2 to 4 follow from this mistake.",
     "fix": ["12.50 over 3.47: points lined up", "0 + 7 = 7; 5 + 4 = 9", "2 + 3 = 5, then 1", "Answer: 15.97"], "notes": "Ask: estimate first. 12 + 3 = 15, so 4.72 can't be right."}],
   "activity": {"title": "Adding and subtracting decimals", "mins": 7,
    "tiers": {"green": [
       {"q": "Work out 3.4 + 2.5.", "a": "5.9"},
       {"q": "6 tenths + 7 tenths = 13 tenths. Exchange 10 tenths: how many ones and tenths is that?", "a": "1 one and 3 tenths"},
       {"q": "Work out 4.7 + 2.8. The tenths make 15: write 5 and carry 1.", "a": "7.5"},
       {"q": "Work out 5.36 + 2.47.", "a": "7.83"},
       {"q": "Work out 8.6 − 3.4.", "a": "5.2"}],
     "yellow": [
       {"q": "Work out 6.75 + 3.8.", "a": "10.55"},
       {"q": "Work out 14.3 + 5.68.", "a": "19.98"},
       {"q": "Work out 7.42 − 3.65.", "a": "3.77"},
       {"q": "Work out 9.2 − 4.57.", "a": "4.63"},
       {"q": "Work out 6 − 2.48.", "a": "3.52"}],
     "red": [
       {"q": "Find the missing digit: 3.□6 + 2.57 = 6.23.", "a": "6: 3.66 + 2.57 = 6.23"},
       {"q": "Ali works out 15.6 + 2.38 and gets 3.94. What should the answer be?", "a": "17.98: he lined up the right-hand digits"},
       {"q": "A ribbon is 3 m long. Ana cuts off 1.45 m. How much is left?", "a": "1.55 m"},
       {"q": "What must be added to 4.37 to make 10?", "a": "5.63"},
       {"q": "Work out 2.5 + 3.75 + 0.8.", "a": "7.05"}]},
    "graph": {"tier": "green", **COLM("4.7", "2.8", "+", done=1)}},
   "problem": {"title": "The relay team",
    "context": "Four runners in a relay team ran these times, in seconds. The school record for the relay is 52.6 seconds.",
    "question": "(a) What was the team's total time? (b) Did they beat the school record? If so, by how much?",
    "think": ["Line up the decimal points for all four times.", "Write 13.4 as 13.40 so every time has two decimal places.", "For (b): which is smaller, the total or the record?"],
    "graph": {"tbl": {"heads": ["Runner", "Time (s)"], "rows": [["Ava", "12.85"], ["Ben", "13.4"], ["Kai", "12.97"], ["Mia", "13.08"]]}},
    "answer": ["(a) The total is 12.85 + 13.40 + 12.97 + 13.08 = 52.30 seconds, or 52.3 seconds.",
               "(b) The record is 52.6 seconds. 52.60 − 52.30 = 0.30, so yes: they beat it by 0.3 seconds."],
    "notes": "Adding four numbers: the hundredths make 20, so carry 2. Ask: why is 52.3 the same as 52.30?"},
   "hinge": {"q": "Work out 8 − 3.26.", "opts": ["4.74", "5.26", "4.84", "5.74"], "ans": "A", "fs": "26",
    "why": ["✓ 8 = 8.00: exchange across both zeros", "3 was taken from 8 and the 0.26 was kept", "The tenths were left as 10 instead of 9", "The one given away wasn't taken off the ones"], "notes": "Reteach writing 8 as 8.00 and exchanging across zeros if more than a quarter miss it."}}],
 "tiered": {
  "bronze": [
   item("LO1", "What is the value of the 7 in 25.673?", "0.07: 7 hundredths", ["Columns after the point: tenths, hundredths, thousandths", "The 7 is in the hundredths", "0.07"],
        tw("What is the value of the 9 in 3.592?", "0.09: 9 hundredths", ["Tenths, hundredths, thousandths", "The 9 is in the hundredths", "0.09"])),
   item("LO1", "Write 6 + 0.4 + 0.03 as a decimal.", "6.43", ["6 ones", "4 tenths, 3 hundredths", "6.43"],
        tw("Write 8 + 0.05 as a decimal.", "8.05", ["8 ones, 0 tenths", "5 hundredths", "8.05"])),
   item("LO2", "Work out 5.67 + 2.85.", "8.52", ["7 + 5 = 12: write 2, carry 1", "6 + 8 + 1 = 15: write 5, carry 1", "5 + 2 + 1 = 8: 8.52"],
        tw("Work out 3.48 + 4.76.", "8.24", ["8 + 6 = 14", "4 + 7 + 1 = 12", "3 + 4 + 1 = 8: 8.24"])),
   item("LO1", "Write the number shown in Grid 1.", "4.24: 3 + 1.2 + 0.04", ["3 ones, 12 tenths, 4 hundredths", "12 tenths = 1.2", "3 + 1.2 + 0.04 = 4.24"],
        tw("What number is 2 ones, 13 tenths and 5 hundredths?", "3.35", ["13 tenths = 1.3", "2 + 1.3 + 0.05", "3.35"]), graph=B10({"h": 3, "t": 12, "o": 4}, dec=True, digits=False)),
   item("LO2", "Work out 7.3 − 2.86.", "4.44", ["7.3 = 7.30", "Exchange a tenth, then a one: 10 − 6 = 4, 12 − 8 = 4", "6 − 2 = 4: 4.44"],
        tw("Work out 9.1 − 3.75.", "5.35", ["9.1 = 9.10", "10 − 5 = 5, 10 − 7 = 3", "8 − 3 = 5: 5.35"]))],
  "silver": [
   item("LO1", "Write 5.62 using only tenths and hundredths.", "56 tenths and 2 hundredths (or 562 hundredths)", ["5 ones = 50 tenths", "50 + 6 = 56 tenths", "56 tenths and 2 hundredths"],
        tw("Write 3.08 using only tenths and hundredths.", "30 tenths and 8 hundredths (or 308 hundredths)", ["3 ones = 30 tenths", "0 more tenths", "30 tenths and 8 hundredths"])),
   item("LO2", "Work out 12.6 + 4.75 + 0.9.", "18.25", ["Line up the points: 12.60, 4.75, 0.90", "Hundredths 5; tenths 6 + 7 + 9 = 22: write 2, carry 2", "18.25"],
        tw("Work out 8.45 + 13.7 + 0.6.", "22.75", ["8.45, 13.70, 0.60", "Tenths 4 + 7 + 6 = 17", "22.75"])),
   item("LO1", "Write the number shown in Grid 2, with no more than 9 in any column.", "2.83: 2 ones, 8 tenths, 3 hundredths", ["1 one, 16 tenths, 23 hundredths", "1 + 1.6 + 0.23", "2.83"],
        tw("What number is 1 one, 17 tenths and 14 hundredths?", "2.84", ["17 tenths = 1.7", "14 hundredths = 0.14", "1 + 1.7 + 0.14 = 2.84"]), graph=B10({"h": 1, "t": 16, "o": 23}, dec=True, digits=False)),
   item("LO2", "Kai works out 9 − 4.35 and gets 5.35. Find his mistake and the right answer.", "He took 4 from 9 and kept the 0.35. 9.00 − 4.35 = 4.65", ["His mistake: the 0.35 wasn't taken away", "Write 9 as 9.00 and exchange across the zeros", "4.65"],
        tw("Zara works out 6 − 2.7 and gets 4.7. Find her mistake and the right answer.", "She took 2 from 6 and kept the 0.7. 6.0 − 2.7 = 3.3", ["Her mistake", "6.0 − 2.7", "3.3"])),
   item("LO2", "What must be added to 3.68 to make 10?", "6.32", ["10 − 3.68", "10.00 − 3.68: exchange across the zeros", "6.32"],
        tw("What must be added to 5.47 to make 10?", "4.53", ["10 − 5.47", "10.00 − 5.47", "4.53"]))],
  "gold": [
   item("LO1", "Use the digits 3, 0, 7 and 5 once each, and a decimal point, to make the number closest to 5.", "5.037", ["Start with 5 ones", "Then the smallest digits after the point: 0, 3, 7", "5.037 is only 0.037 away"],
        tw("Use the digits 2, 0, 9 and 6 once each, and a decimal point, to make the number closest to 6.", "6.029", ["6 ones", "Then 0, 2, 9", "6.029"])),
   item("LO1", "How many times greater is the value of the 6 in 6.25 than the 6 in 0.06?", "100: 6 and 0.06", ["6 is in the ones; 0.06 is 6 hundredths", "Ones → tenths → hundredths: two columns", "10 × 10 = 100"],
        tw("How many times greater is the value of the 3 in 30.1 than the 3 in 0.03?", "1,000: 30 and 0.03", ["Tens and hundredths", "Three columns apart", "1,000"])),
   item("LO2", "Three numbers add up to 10. Two of them are 3.45 and 2.8. What is the third?", "3.75: 10 − 6.25", ["3.45 + 2.8 = 6.25", "10 − 6.25", "3.75"],
        tw("Three numbers add up to 12. Two of them are 4.65 and 5.9. What is the third?", "1.45: 12 − 10.55", ["4.65 + 5.9 = 10.55", "12 − 10.55", "1.45"])),
   item("LO2", "Use the digits 1 to 6 once each to make two numbers like □.□□ with the smallest possible total.", "3.81 (e.g. 1.35 + 2.46)", ["Smallest digits in the ones: 1 and 2", "Then the tenths: 3 and 4", "1.35 + 2.46 = 3.81"],
        tw("Use the digits 2 to 7 once each to make two numbers like □.□□ with the smallest possible total.", "6.03 (e.g. 2.46 + 3.57)", ["Ones: 2 and 3", "Tenths: 4 and 5", "6.03"])),
   item("LO1", "Explain why 0.5 is bigger than 0.45, even though 45 is bigger than 5.", "0.5 is 5 tenths, or 50 hundredths. 0.45 is 45 hundredths, and 50 > 45", ["Compare the tenths first: 5 and 4", "Or write both in hundredths: 0.50 and 0.45", "50 hundredths > 45 hundredths"],
        tw("Explain why 2.7 is bigger than 2.69.", "2.7 = 2.70: 70 hundredths beats 69 hundredths", ["Same ones", "Tenths: 7 beats 6", "2.70 > 2.69"]))]},
 "exitWritten": True,
 "exitA": [{"q": "What number is 2 ones, 15 tenths and 3 hundredths?", "a": "3.53"},
           {"q": "Work out 7 − 2.64.", "a": "4.36"}],
 "exitB": [{"q": "What number is 4 ones, 12 tenths and 7 hundredths?", "a": "5.27"},
           {"q": "Work out 9 − 3.58.", "a": "5.42"}],
 "plenary": {"q": "Why must you line up the decimal points, not the right-hand digits?",
   "follow": "Next lesson: multiplying and dividing by 10 and 100, moving digits through the place value grid.",
   "graph": COLM("4.75", "2.6", "+"),
   "notes": "Lining up the points puts tenths under tenths and hundredths under hundredths. The right-hand digits only line up when both numbers have the same number of decimal places."},
}
save(Ld, "y7-u1-l3")
