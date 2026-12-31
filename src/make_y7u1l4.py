# Builds y7-u1-l4.json: Year 7 Unit 1 Lesson 4, Multiplying and dividing by 10 and 100 (why the digits move; related calculations)
import sys; sys.path.insert(0, "/home/claude/web/y7u1lib")
from common import *
from kw import KW
from decimal import Decimal as D

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

# ---------- checks (exact decimals) ----------
def x(s): return D(str(s).replace(",", ""))
assert D("6.342") - 6 - D("0.3") == D("0.042") and 3465 + 2879 == 6344 and 7 * 8 == 56 and 36 // 4 == 9                                                  # Do Now
# cycle 1
assert x("3.4") * 10 == 34 and x(52) / 100 == x("0.52") and x("0.7") * 100 == 70 and x(4500) / 1000 == x("4.5")
assert x("4.56") * 100 == 456 and x("0.38") * 10 == x("3.8") and x(73) / 100 == x("0.73") and x("6.2") / 10 == x("0.62") and x("0.9") * 100 == 90 and x(5) / 100 == x("0.05")
assert x("3.7") * 100 == 370 and x("3.7") * 10 == 37 and x(45) / 100 == x("0.45") and x(45) / 10 == x("4.5") and x(45) / 1000 == x("0.045") and x("2.5") * 10 == 25
assert x(34) * 10 == 340 and x("2.6") * 10 == 26 and x(58) / 10 == x("5.8") and x("7.5") * 100 == 750 and x(360) / 10 == 36
assert x("0.65") * 100 == 65 and x("4.08") * 10 == x("40.8") and x(9) / 100 == x("0.09") and x("0.3") / 10 == x("0.03") and x("52.7") / 100 == x("0.527")
assert x(34) / 100 == x("0.34") and x("6.5") / x("0.065") == 100 and x("3.2") * 10 == 32 and x(24) / 100 == x("0.24") and x("0.07") * 10 * 100 == 70
assert x("0.5") * 100 == 50                                                                                                                             # hinge 1
# cycle 2
assert 23 * 4 == 92 and 230 * 4 == 920 and x("2.3") * 4 == x("9.2") and 230 * 40 == 9200 and 84 // 7 == 12 and 8400 // 7 == 1200 and x("8.4") / 7 == x("1.2")
assert 36 * 7 == 252 and x("3.6") * 7 == x("25.2") and 48 * 6 == 288 and 48 * x("0.6") == x("28.8") and 15 * 3 == 45 and 150 * 30 == 4500 and 26 * 4 == 104 and x("2.6") * x("0.4") == x("1.04")
assert 96 // 8 == 12 and x("9.6") / 8 == x("1.2") and 72 // 9 == 8 and 7200 // 9 == 800
assert 17 * 6 == 102 and x("1.7") * 6 == x("10.2") and 34 * 8 == 272 and 340 * 80 == 27200 and 45 * 3 == 135 and x("4.5") * 30 == 135
assert 23 * 3 == 69 and 230 * 3 == 690 and 14 * 5 == 70 and x("1.4") * 5 == 7 and 12 * 4 == 48 and 12 * 40 == 480 and 56 // 7 == 8 and 560 // 7 == 80 and 9 * 6 == 54 and x("0.9") * 6 == x("5.4")
assert 32 * 7 == 224 and x("3.2") * 70 == 224 and 18 * 6 == 108 and x("1.8") * x("0.6") == x("1.08") and 63 // 9 == 7 and x("6.3") / 9 == x("0.7") and 25 * 4 == 100 and x("2.5") * 400 == 1000 and 48 // 6 == 8 and 4800 // 6 == 800
assert x("3.6") * 7 == x("25.2") and 24 * 3 == 72 and x("2.4") * x("0.3") == x("0.72") and x("1.35") * 100 == 135 and 47 * 23 == 1081 and x("4.7") * x("2.3") == x("10.81") and 84 // 4 == 21 and 84 / x("0.4") == 210
assert 26 * 3 == 78 and x("2.6") * 30 == 78                                                                                                            # hinge 2
assert 100 * x("0.75") == 75 and 10 * x("1.20") == 12 and 75 + 12 == 87 and 100 - 87 == 13                                                              # problem
# practice
assert x("6.4") * 10 == 64 and x("8.7") * 10 == 87 and x(523) / 100 == x("5.23") and x(418) / 100 == x("4.18") and x("0.3") * 100 == 30 and x("0.6") * 100 == 60
assert 16 * 5 == 80 and x("1.6") * 5 == 8 and 14 * 6 == 84 and x("1.4") * 6 == x("8.4") and 42 // 6 == 7 and 420 // 6 == 70 and 54 // 9 == 6 and 540 // 9 == 60
assert x("0.08") * 100 == 8 and x("0.05") * 100 == 5 and x(7) / 100 == x("0.07") and x(3) / 100 == x("0.03") and x("4.5") * 100 == 450 and x("3.6") / 10 == x("0.36")
assert 27 * 4 == 108 and x("2.7") * x("0.4") == x("1.08") and 19 * 3 == 57 and x("1.9") * x("0.3") == x("0.57") and 35 * 2 == 70 and x("3.5") * 20 == 70 and 12 * 3 == 36 and x("1.2") * 30 == 36
assert x("0.045") * 100 / 10 == x("0.045") / 10 * 100 == x("0.45") and x("6.2") * 10 * 10 / 100 == x("6.2") and x(3400) / x("3.4") == 1000 and x(52) / x("0.052") == 1000
assert 125 * 8 == 1000 and x("12.5") * x("0.8") == 10 and x("1.25") * 80 == 100 and 25 * 12 == 300 and x("2.5") * x("1.2") == 3 and x("0.25") * 120 == 30
assert 34 * 26 == 884 and x("3.4") * x("2.6") == x("8.84") == x("0.34") * 26 and 21 * 15 == 315 and x("2.1") * 15 == x("31.5") == 21 * x("1.5")
assert 6 / x("0.1") == 60 and 8 * x("0.1") == x("0.8")
# exit
assert x("0.7") * 100 == 70 and 38 * 7 == 266 and x("3.8") * 70 == 266 and x(45) / 100 == x("0.45") and 43 * 6 == 258 and x("4.3") * x("0.6") == x("2.58")

Ld = {
 "id": "Y7-U1-L4", "unit": "Year 7 · Place value", "title": "Multiplying and dividing by 10 and 100",
 "objectives": [
  {"n": "1", "short": "× and ÷ by 10 and 100", "head": "Multiply and divide by 10 and 100",
   "text": "I can multiply or divide any whole number or decimal by 10 or 100 by moving the digits, and explain why they move.",
   "pos": "Understand why digits move left or right when a number is being multiplied or divided by 10 or 100; be able to multiply or divide any integer or decimal by 10 or 100", "cycle": "Part 1"},
  {"n": "2", "short": "Related calculations", "head": "Use a known fact to work out related calculations",
   "text": "I can use a calculation I know to work out one that differs by a factor of 10 or 100, such as 2.3 × 4 from 23 × 4 = 92.",
   "pos": "Be able to deduce the value of a calculation that differs from a known calculation by a factor of 10 or 100", "cycle": "Part 2"}],
 "timing": TIMING("multiplying and dividing by 10 and 100", "related calculations"), "pace": PACE,
 "resources": "Base 10 blocks if you have them (a flat as 1 whole). A large place value chart with digit cards that can slide. Exit ticket B slips.",
 "prereq": [
  {"title": "Times tables", "remind": "Know the multiplication facts up to 12 × 12, and the divisions that go with them.", "eg": "7 × 8 = 56, so 56 ÷ 8 = 7"},
  {"title": "Decimal place value", "remind": "The columns after the point are tenths, hundredths and thousandths.", "eg": "in 2.35 the 5 is worth 0.05"}],
 "explore": {"title": "the digit mover",
  "intro": "Press × 10, × 100, ÷ 10 or ÷ 100 and watch the digits slide through the place value chart. The decimal point stays still. Grey zeros are placeholders. Work through the steps, then try your own numbers.",
  "prompts": ["3.4 × 10: where did the 4 go? What is it worth now?", "52 ÷ 100: why do we need a 0 in the ones?",
              "0.7 × 100: why does the answer need a 0?", "4,500 to 4.5: which buttons, and why?"]},
 "keywords": [KW["multiply"], KW["divide"], KW["product"], KW["quotient"], KW["placeholder"]],
 "doNow": [
  {"tag": "YESTERDAY · Y7 U1 L3 Base 10 – decimals", "q": "What is the value of the 4 in 6.342?", "a": "0.04: 4 hundredths"},
  {"tag": "LAST WEEK · Y7 U1 L2 Addition and subtraction", "q": "Work out 3,465 + 2,879.", "a": "6,344"},
  {"tag": "LAST MONTH · KS2 Year 6 Times tables", "q": "Work out 7 × 8.", "a": "56"},
  {"tag": "LAST YEAR · KS2 Year 6 Fractions", "q": "What is ¼ of 36?", "a": "9"}],
 "cycles": [
  {"short": "× and ÷ by 10 and 100", "title": "Multiply and divide by 10 and 100", "los": "Objective 1", "sectionAnim": "times10",
   "concept": {"title": "The digits move, the point stays",
    "points": ["Multiplying by 10 makes every part 10 times bigger: ones become tens and tenths become ones. So every digit moves one column left.",
               "Dividing by 10 makes every part 10 times smaller, so every digit moves one column right. × 100 and ÷ 100 move the digits two columns.",
               "3.4 × 10 = 34. 52 ÷ 100 = 0.52. 0.7 × 100 = 70: a 0 holds the empty ones column."],
    "key": "The decimal point doesn't move: the digits do. Fill empty columns up to the point with placeholder zeros.",
    "graph": SHIFT("3.4", 1),
    "notes": "Show 3.4 in blocks (a flat is 1). × 10: each flat becomes a big cube (a ten) and each rod becomes a flat. Every block is 10 times bigger, so every digit moves left."},
   "pairs": [
    {"change": "× 10, and a number less than 1.",
     "method": {"title": "Multiply by 10 or 100", "steps": [["Write the number in a place value chart.", "4.56"], ["× 10: every digit moves one column left. × 100: two columns.", "4 ones → 4 hundreds"], ["Fill empty columns up to the point with 0.", "4.56 × 100 = 456"]]},
     "ido": {"q": "Work out 4.56 × 100.", "graph": SHIFT("4.56", 2), "steps": ["× 100: two columns left", "4 ones → 4 hundreds, 5 tenths → 5 tens", "6 hundredths → 6 ones", "456"]},
     "wedo": {"q": "Work out 0.38 × 10.", "steps": ["× 10: one column left", "3 tenths → 3 ones", "8 hundredths → 8 tenths", "3.8"]}},
    {"change": "÷ 10, and a decimal.",
     "method": {"title": "Divide by 10 or 100", "steps": [["÷ 10: every digit moves one column right. ÷ 100: two columns.", "73 ÷ 100"], ["Keep the point where it is.", "7 tens → 7 tenths, 3 ones → 3 hundredths"], ["Put a 0 in the ones if it's empty.", "0.73"]]},
     "ido": {"q": "Work out 73 ÷ 100.", "steps": ["÷ 100: two columns right", "7 tens → 7 tenths; 3 ones → 3 hundredths", "a 0 holds the ones", "0.73"]},
     "wedo": {"q": "Work out 6.2 ÷ 10.", "steps": ["÷ 10: one column right", "6 ones → 6 tenths; 2 tenths → 2 hundredths", "0.62"]}},
    {"change": "÷ 100, with two placeholder zeros.",
     "method": {"title": "Use placeholder zeros", "steps": [["Move the digits.", "0.9 × 100: 9 tenths → 9 tens"], ["Columns between the digits and the point are empty.", "nothing in the ones"], ["Fill them with 0.", "90"]]},
     "ido": {"q": "Work out 0.9 × 100.", "graph": SHIFT("0.9", 2), "steps": ["two columns left", "9 tenths → 9 tens", "the ones column is empty: write 0", "90"]},
     "wedo": {"q": "Work out 5 ÷ 100.", "steps": ["two columns right", "5 ones → 5 hundredths", "0 ones and 0 tenths hold the gap", "0.05"]}}],
   "cloze": {"text": "Multiplying by 10 moves every digit one column to the {left}. Dividing by 100 moves every digit two columns to the {right}. The decimal {point} stays where it is. 0.6 × 100 = {60}: a {placeholder} holds the empty ones column.",
             "extra": ["600", "down", "tens"]},
   "mcqs": [
    {"q": "Work out 3.7 × 100.", "opts": ["370", "3.700", "37", "300.7"], "ans": "A",
     "why": ["✓ every digit moves two columns left", "Zeros on the end of a decimal don't change it: 3.700 = 3.7", "That's × 10", "Only the 3 moved"], "notes": "B is \"add two zeros\": it fails for decimals."},
    {"q": "Work out 45 ÷ 100.", "opts": ["0.45", "4.5", "4,500", "0.045"], "ans": "A",
     "why": ["✓ every digit moves two columns right", "That's ÷ 10", "That's × 100", "That's ÷ 1,000"], "notes": "Ask: should the answer be bigger or smaller than 45?"}],
   "miscons": [
    {"who": "Kai", "task": "Work out 2.5 × 10.",
     "lines": ["× 10 means add a 0 on the end", "2.5 with a 0 on the end is 2.50", "2.50 is 10 times bigger", "Answer: 2.50"], "wrong": 0,
     "why": "\"Add a 0\" only works for whole numbers: 2.50 is still 2.5. × 10 moves every digit one column left: 2 ones become 2 tens and 5 tenths become 5 ones. Lines 2 to 4 follow from this mistake.",
     "fix": ["× 10: every digit moves one column left", "2 ones → 2 tens", "5 tenths → 5 ones", "Answer: 25"], "notes": "Ask: is 2.50 really 10 times bigger than 2.5? Show both in blocks."}],
   "activity": {"title": "Multiplying and dividing by 10 and 100", "mins": 7,
    "tiers": {"green": [
       {"q": "Work out 34 × 10.", "a": "340"},
       {"q": "Work out 2.6 × 10.", "a": "26"},
       {"q": "Work out 58 ÷ 10.", "a": "5.8"},
       {"q": "Work out 7.5 × 100.", "a": "750"},
       {"q": "Work out 360 ÷ 10.", "a": "36"}],
     "yellow": [
       {"q": "Work out 0.65 × 100.", "a": "65"},
       {"q": "Work out 4.08 × 10.", "a": "40.8"},
       {"q": "Work out 9 ÷ 100.", "a": "0.09"},
       {"q": "Work out 0.3 ÷ 10.", "a": "0.03"},
       {"q": "Work out 52.7 ÷ 100.", "a": "0.527"}],
     "red": [
       {"q": "Find the missing number: □ × 100 = 34.", "a": "0.34: 34 ÷ 100"},
       {"q": "Find the missing number: 6.5 ÷ □ = 0.065.", "a": "100: the digits moved two columns right"},
       {"q": "Ana says 3.2 × 10 = 3.20. Is she right? What is 3.2 × 10?", "a": "No: 3.20 is still 3.2. 3.2 × 10 = 32"},
       {"q": "A pack of 100 pencils costs £24. How much is one pencil?", "a": "£0.24: 24 ÷ 100"},
       {"q": "Work out 0.07 × 10 × 100.", "a": "70: × 1,000 altogether"}]},
    "graph": {"tier": "green", **SHIFT("2.6", 1, blank=True)}},
   "hinge": {"q": "Work out 0.5 × 100.", "opts": ["50", "0.500", "5", "500"], "ans": "A", "fs": "26",
    "why": ["✓ 5 tenths → 5 tens, and a 0 holds the ones", "Zeros on the end of a decimal don't change it: 0.500 = 0.5", "That's × 10", "That's × 1,000"], "notes": "Reteach with the digit mover if more than a quarter miss it."}},
  {"short": "Related calculations", "title": "Use a known fact to work out related calculations", "los": "Objective 2", "sectionAnim": "related",
   "concept": {"title": "Change a number, change the answer",
    "points": ["If one number in a multiplication is 10 times bigger, the answer is 10 times bigger. 23 × 4 = 92, so 230 × 4 = 920.",
               "If one number is 10 times smaller, so is the answer: 2.3 × 4 = 9.2. Change both numbers and the changes combine: 230 × 40 = 9,200.",
               "Division: if the number you divide is 100 times bigger, so is the answer. 84 ÷ 7 = 12, so 8,400 ÷ 7 = 1,200 and 8.4 ÷ 7 = 1.2."],
    "key": "Work out how each number changed (× 10, ÷ 100 …), then change the answer the same way.",
    "graph": REL(["23", "×", "4", "=", "92"], ["2.3", "×", "4", "=", "9.2"], [[0, "÷ 10"], [4, "÷ 10"]]),
    "notes": "Ask: 2.3 × 4 is about 2 × 4. Is 9.2 sensible? Estimating checks where the point goes."},
   "pairs": [
    {"change": "the second number changes.",
     "method": {"title": "One number changes", "steps": [["Start from the fact you know.", "36 × 7 = 252"], ["How has one number changed?", "3.6 is 36 ÷ 10"], ["Change the answer the same way.", "252 ÷ 10 = 25.2"]]},
     "ido": {"q": "Use 36 × 7 = 252 to work out 3.6 × 7.", "graph": REL(["36", "×", "7", "=", "252"], ["3.6", "×", "7", "=", "?"], [[0, "÷ 10"], [4, "÷ 10"]]), "steps": ["3.6 = 36 ÷ 10", "so the answer is ÷ 10 too", "252 ÷ 10", "25.2"]},
     "wedo": {"q": "Use 48 × 6 = 288 to work out 48 × 0.6.", "steps": ["0.6 = 6 ÷ 10", "so the answer is ÷ 10 too", "28.8"]}},
    {"change": "both numbers 10 times smaller.",
     "method": {"title": "Both numbers change", "steps": [["Find the change in each number.", "150 × 30: × 10 and × 10"], ["Combine the changes.", "× 10 then × 10 is × 100"], ["Change the answer.", "45 × 100 = 4,500"]]},
     "ido": {"q": "Use 15 × 3 = 45 to work out 150 × 30.", "steps": ["150 = 15 × 10", "30 = 3 × 10", "the answer is × 100", "4,500"]},
     "wedo": {"q": "Use 26 × 4 = 104 to work out 2.6 × 0.4.", "steps": ["2.6 = 26 ÷ 10", "0.4 = 4 ÷ 10", "the answer is ÷ 100", "1.04"]}},
    {"change": "the number you divide is 100 times bigger.",
     "method": {"title": "Related divisions", "steps": [["Start from the fact you know.", "96 ÷ 8 = 12"], ["How has the number you divide changed?", "9.6 = 96 ÷ 10"], ["Change the answer the same way.", "9.6 ÷ 8 = 1.2"]]},
     "ido": {"q": "Use 96 ÷ 8 = 12 to work out 9.6 ÷ 8.", "steps": ["9.6 = 96 ÷ 10", "so the answer is ÷ 10 too", "12 ÷ 10", "1.2"]},
     "wedo": {"q": "Use 72 ÷ 9 = 8 to work out 7,200 ÷ 9.", "steps": ["7,200 = 72 × 100", "so the answer is × 100 too", "800"]}}],
   "cloze": {"text": "23 × 4 = 92. If one number is 10 times bigger, the answer is 10 times {bigger}, so 230 × 4 = {920}. 2.3 × 4 = {9.2}. If both numbers are 10 times bigger, the answer is {100} times bigger. 84 ÷ 7 = 12, so 840 ÷ 7 = {120}.",
             "extra": ["smaller", "9,200", "1.2"]},
   "mcqs": [
    {"q": "17 × 6 = 102. What is 1.7 × 6?", "opts": ["10.2", "1.02", "102", "1,020"], "ans": "A",
     "why": ["✓ 1.7 is 17 ÷ 10, so the answer is ÷ 10", "That's ÷ 100, but only one number changed", "That's the fact you started with", "That multiplies instead of dividing"], "notes": "Estimate: 1.7 × 6 is about 2 × 6 = 12."},
    {"q": "34 × 8 = 272. What is 340 × 80?", "opts": ["27,200", "2,720", "272,000", "272"], "ans": "A",
     "why": ["✓ × 10 and × 10 make × 100", "Only one of the changes was used", "That's × 1,000", "Nothing was changed"], "notes": "Each number's change counts."}],
   "miscons": [
    {"who": "Zara", "task": "Use 45 × 3 = 135 to work out 4.5 × 30.",
     "lines": ["4.5 is 45 ÷ 10", "30 is 3 × 10", "So the answer is 135 × 10 × 10", "Answer: 13,500"], "wrong": 2,
     "why": "One number was divided by 10 and the other was multiplied by 10, so the changes cancel out: ÷ 10 then × 10. Line 4 follows from this mistake.",
     "fix": ["4.5 is 45 ÷ 10", "30 is 3 × 10", "÷ 10 and × 10 cancel out", "Answer: 135"], "notes": "Ask: estimate 4.5 × 30. About 5 × 30 = 150, so 13,500 is far too big."}],
   "activity": {"title": "Related calculations", "mins": 7,
    "tiers": {"green": [
       {"q": "23 × 3 = 69. What is 230 × 3?", "a": "690"},
       {"q": "14 × 5 = 70. What is 1.4 × 5?", "a": "7"},
       {"q": "Use 12 × 4 = 48 to work out 12 × 40. 40 is 4 × 10, so the answer is 10 times bigger.", "a": "480"},
       {"q": "56 ÷ 7 = 8. What is 560 ÷ 7?", "a": "80"},
       {"q": "9 × 6 = 54. What is 0.9 × 6?", "a": "5.4"}],
     "yellow": [
       {"q": "32 × 7 = 224. What is 3.2 × 70?", "a": "224: ÷ 10 and × 10 cancel out"},
       {"q": "18 × 6 = 108. What is 1.8 × 0.6?", "a": "1.08: ÷ 100 altogether"},
       {"q": "63 ÷ 9 = 7. What is 6.3 ÷ 9?", "a": "0.7"},
       {"q": "25 × 4 = 100. What is 2.5 × 400?", "a": "1,000: ÷ 10 then × 100 is × 10"},
       {"q": "48 ÷ 6 = 8. What is 4,800 ÷ 6?", "a": "800"}],
     "red": [
       {"q": "36 × 7 = 252. Find the missing number: 3.6 × □ = 25.2.", "a": "7"},
       {"q": "Sam says 2.4 × 0.3 = 7.2 because 24 × 3 = 72. Is Sam right? What is 2.4 × 0.3?", "a": "No: both numbers are ÷ 10, so the answer is ÷ 100. 0.72"},
       {"q": "One pen costs £1.35. How much do 100 pens cost?", "a": "£135"},
       {"q": "47 × 23 = 1,081. What is 4.7 × 2.3?", "a": "10.81: ÷ 100 altogether"},
       {"q": "84 ÷ 4 = 21. What is 84 ÷ 0.4?", "a": "210: dividing by a number 10 times smaller gives an answer 10 times bigger"}]},
    "graph": {"tier": "green", **REL(["12", "×", "4", "=", "48"], ["12", "×", "40", "=", "?"], [[2, "× 10"], [4, "× 10"]])}},
   "problem": {"title": "The school fair",
    "context": "At the school fair, raffle tickets cost £0.75 each and hot drinks cost £1.20 each. The fair sold 100 raffle tickets and 10 hot drinks. It needs £100 to cover its costs.",
    "question": "(a) How much money did the tickets and drinks make altogether? (b) Did the fair cover its costs? If not, how much more does it need?",
    "think": ["100 tickets at £0.75: which way do the digits move?", "10 drinks at £1.20: × 10.", "For (b): compare the total with £100."],
    "graph": {"tbl": {"heads": ["Item", "Price", "Number sold"], "rows": [["Raffle ticket", "£0.75", "100"], ["Hot drink", "£1.20", "10"]]}},
    "answer": ["(a) Tickets: 100 tickets at £0.75 each make £75. Drinks: 10 drinks at £1.20 each make £12. Altogether £87.",
               "(b) No: £87 is less than £100, so it needs £13 more."],
    "notes": "× 100 moves 0.75 two columns left to 75. Ask: why is 10 × 1.20 not 1.200?"},
   "hinge": {"q": "26 × 3 = 78. What is 2.6 × 30?", "opts": ["78", "7.8", "780", "0.78"], "ans": "A", "fs": "26",
    "why": ["✓ ÷ 10 and × 10 cancel out", "Only the ÷ 10 was used", "Only the × 10 was used", "Both changes were treated as ÷ 10"], "notes": "Reteach with Zara's working if more than a quarter miss it."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Work out 6.4 × 10.", "64", ["× 10: one column left", "6 ones → 6 tens, 4 tenths → 4 ones", "64"],
        tw("Work out 8.7 × 10.", "87", ["One column left", "8 tens, 7 ones", "87"])),
   item("LO1", "Work out 523 ÷ 100.", "5.23", ["÷ 100: two columns right", "5 hundreds → 5 ones", "5.23"],
        tw("Work out 418 ÷ 100.", "4.18", ["Two columns right", "4 hundreds → 4 ones", "4.18"])),
   item("LO1", "Work out 0.3 × 100. Use Chart 1.", "30", ["× 100: two columns left", "3 tenths → 3 tens", "A 0 holds the ones: 30"],
        tw("Work out 0.6 × 100.", "60", ["Two columns left", "6 tenths → 6 tens", "60"]), graph=SHIFT("0.3", 2, blank=True)),
   item("LO2", "16 × 5 = 80. What is 1.6 × 5?", "8", ["1.6 = 16 ÷ 10", "So the answer ÷ 10", "80 ÷ 10 = 8"],
        tw("14 × 6 = 84. What is 1.4 × 6?", "8.4", ["1.4 = 14 ÷ 10", "84 ÷ 10", "8.4"])),
   item("LO2", "42 ÷ 6 = 7. What is 420 ÷ 6?", "70", ["420 = 42 × 10", "So the answer × 10", "70"],
        tw("54 ÷ 9 = 6. What is 540 ÷ 9?", "60", ["540 = 54 × 10", "6 × 10", "60"]))],
  "silver": [
   item("LO1", "Work out 0.08 × 100.", "8", ["Two columns left", "8 hundredths → 8 ones", "8"],
        tw("Work out 0.05 × 100.", "5", ["Two columns left", "5 hundredths → 5 ones", "5"])),
   item("LO1", "Work out 7 ÷ 100.", "0.07", ["Two columns right", "7 ones → 7 hundredths", "0 ones, 0 tenths: 0.07"],
        tw("Work out 3 ÷ 100.", "0.03", ["Two columns right", "3 hundredths", "0.03"])),
   item("LO1", "Find the missing number: 4.5 × □ = 450.", "100", ["4 ones → 4 hundreds", "Two columns left", "× 100"],
        tw("Find the missing number: 3.6 ÷ □ = 0.36.", "10", ["3 ones → 3 tenths", "One column right", "÷ 10"])),
   item("LO2", "27 × 4 = 108. What is 2.7 × 0.4? Use Diagram 2.", "1.08", ["2.7 = 27 ÷ 10; 0.4 = 4 ÷ 10", "The answer is ÷ 100", "1.08"],
        tw("19 × 3 = 57. What is 1.9 × 0.3?", "0.57", ["Both ÷ 10", "÷ 100 altogether", "0.57"]), graph=REL(["27", "×", "4", "=", "108"], ["2.7", "×", "0.4", "=", "?"], [[0, "÷ 10"], [2, "÷ 10"], [4, "÷ 100"]])),
   item("LO2", "Kai says 3.5 × 20 = 7 because 35 × 2 = 70. Find his mistake and the right answer.", "He divided by 10 but forgot the × 10. ÷ 10 and × 10 cancel: 3.5 × 20 = 70", ["3.5 = 35 ÷ 10", "20 = 2 × 10", "They cancel: 70"],
        tw("Mia says 1.2 × 30 = 3.6 because 12 × 3 = 36. Find her mistake and the right answer.", "÷ 10 and × 10 cancel: 1.2 × 30 = 36", ["1.2 = 12 ÷ 10", "30 = 3 × 10", "36"]))],
  "gold": [
   item("LO1", "Start with 0.045. Which gives the bigger answer: × 100 then ÷ 10, or ÷ 10 then × 100?", "Neither: both give 0.45, because both are × 10 altogether", ["× 100 then ÷ 10: 4.5, then 0.45", "÷ 10 then × 100: 0.0045, then 0.45", "Both are × 10 overall"],
        tw("Start with 6.2. Do × 10, then × 10, then ÷ 100. What do you get?", "6.2: × 100 then ÷ 100 cancel", ["62, then 620", "÷ 100: 6.2", "Back where you started"])),
   item("LO1", "How many times bigger is 3,400 than 3.4?", "1,000: the digits move three columns", ["3 ones → 3 thousands", "Three columns left", "× 1,000"],
        tw("How many times smaller is 0.052 than 52?", "1,000", ["5 tens → 5 hundredths", "Three columns right", "÷ 1,000"])),
   item("LO2", "Use 125 × 8 = 1,000 to work out 12.5 × 0.8 and 1.25 × 80.", "10 and 100", ["12.5 × 0.8: ÷ 10 and ÷ 10, so ÷ 100: 10", "1.25 × 80: ÷ 100 and × 10, so ÷ 10", "100"],
        tw("Use 25 × 12 = 300 to work out 2.5 × 1.2 and 0.25 × 120.", "3 and 30", ["÷ 100: 3", "÷ 100 and × 10: ÷ 10", "30"])),
   item("LO2", "34 × 26 = 884. Write two different calculations with the answer 8.84.", "e.g. 3.4 × 2.6 and 0.34 × 26", ["8.84 = 884 ÷ 100", "Share the ÷ 100 between the numbers", "3.4 × 2.6, or 0.34 × 26, or 34 × 0.26"],
        tw("21 × 15 = 315. Write two calculations with the answer 31.5.", "e.g. 2.1 × 15 and 21 × 1.5", ["31.5 = 315 ÷ 10", "÷ 10 on one number", "2.1 × 15 or 21 × 1.5"])),
   item("LO2", "Explain why 6 ÷ 0.1 is bigger than 6.", "How many tenths make 6? 60. Dividing by 0.1 gives the same as × 10", ["6 ÷ 0.1: how many 0.1s fit in 6?", "10 in each one, so 60", "60 > 6"],
        tw("Explain why 8 × 0.1 is smaller than 8.", "8 lots of a tenth is 8 tenths: 0.8. × 0.1 gives the same as ÷ 10", ["8 × 0.1 = 8 tenths", "0.8", "0.8 < 8"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Work out 0.7 × 100.", "a": "70"},
           {"q": "38 × 7 = 266. What is 3.8 × 70?", "a": "266"}],
 "exitB": [{"q": "Work out 45 ÷ 100.", "a": "0.45"},
           {"q": "43 × 6 = 258. What is 4.3 × 0.6?", "a": "2.58"}],
 "plenary": {"q": "When you multiply by 10, why do the digits move and not the decimal point?",
   "follow": "Next lesson: multiplication, using arrays.",
   "graph": SHIFT("3.4", 1),
   "notes": "Every part becomes 10 times bigger: each digit's column changes, so the digit moves. The point always sits between the ones and the tenths."},
}
save(Ld, "y7-u1-l4")
