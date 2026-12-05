# Builds u9-l7.json: Year 8 Unit 9 Lesson 7, A changing mean
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

def TWR(vals, mean=None, new=None, hide=None):
    cats = [chr(65 + i) for i in range(len(vals))]
    cols = [("accent4" if new is not None and i in new else "accent1") for i in range(len(vals))]
    return bc(cats, vals, xt="Tower", yt="Cubes", ystep=1 if max(v for v in vals if v != "?") <= 12 else 2, cubes=True, colors=cols, hide=hide,
              line=({"y": mean, "t": "mean"} if mean is not None else None))
def ROWS(m1, n1, m2, n2, l1="Before", l2="After", brace=None, top=None):
    return bmod([(l1, [(m1, m1, "accent3")] * n1), (l2, [(m2, m2, "accent1")] * n2)], brace=brace, top=top)

C1 = TWR([4, 6, 5, 5, 10], 6, new=[4])
C2 = ROWS(5, 4, 6, 5, l1="Before: 4 × 5", l2="After: 5 × 6", top="20 before, 30 after: 10 was added")
GA = TWR([3, 5, 4, 8], 5, new=[3])
GB = ROWS(4, 3, 5, 4)
PROB = bmod([("Now", [(288, "9 × 32 = 288", "accent3")]), ("Target", [(288, "288", "accent3"), (62, "?", "accent2")])], brace="10 × 35 = 350")

Ld = {
 "id": "U9-L7", "unit": "Year 8 · Univariate data", "title": "A changing mean",
 "objectives": [
  {"n": "1", "short": "Adding and removing", "head": "Add or remove data",
   "text": "I can find the new mean when data is added or removed, and say whether the mean goes up, down or stays the same.",
   "pos": "Be able to calculate a new mean when values are added or removed; understand the effect of adding a value above, below or equal to the mean", "cycle": "Part 1"},
  {"n": "2", "short": "Missing data", "head": "Missing data and two groups",
   "text": "I can find a missing value when the mean changes, and find the mean of two groups put together.",
   "pos": "Be able to find a value added or removed from a change in the mean; be able to find the mean of combined groups", "cycle": "Part 2"}],
 "timing": TIMING("find a new mean after adding or removing data", "find missing data and the mean of two groups"), "pace": PACE,
 "resources": "Exit ticket B slips. Multilink cubes, if you have them.",
 "prereq": [
  {"title": "Total from the mean", "remind": "Mean × how many.", "eg": "mean 5 of 4 numbers: total 20"},
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "30 ÷ 5 = 6"},
  {"title": "Decimal answers", "remind": "Keep dividing.", "eg": "69 ÷ 5 = 13.8"}],
 "explore": {"title": "the mean changer",
  "intro": "Choose a new value and press Add it. Watch the mean line move. Then press Remove last.",
  "prompts": ["Add a value bigger than the mean. What happens to the mean?",
              "Can you add a value that leaves the mean exactly where it is?",
              "Why does adding 10 move the mean less when there are more towers?",
              "Remove a small tower. Which way does the mean move?"]},
 "keywords": [KW["mean"], KW["average"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L6 Using the mean", "q": "The mean of 6 numbers is 7. What is their total?", "a": "42"},
  {"tag": "LAST WEEK · U9 L3 Representing data", "q": "The bars of a bar chart are 4, 9, 6 and 1. How many more are in the tallest bar than the shortest?", "a": "8"},
  {"tag": "LAST MONTH · U8 L3 Direct proportion in the Cartesian plane", "q": "y is directly proportional to x. When x = 4, y = 12. What is y when x = 7?", "a": "21"},
  {"tag": "LAST YEAR · Y7 U10 L3 Finding midpoints", "q": "What is the x-coordinate of the midpoint of (2, 4) and (8, 10)?", "a": "5"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Adding and removing", "title": "Add or remove data", "los": "Objective 1", "sectionAnim": "change",
   "concept": {"title": "New total ÷ new count",
    "points": ["When you add or remove a value, both the total and the count change.",
               "New mean = new total ÷ new number of values.",
               "Add a value above the mean and the mean goes up. Below it, the mean goes down. Equal to it, the mean stays the same."],
    "key": "Change the total and the count.",
    "graph": C1,
    "notes": "The mean of 4, 6, 5 and 5 is 5. Add 10 (the orange tower). Ask: why is the new mean 6, not 7.5?"},
   "pairs": [
    {"change": "five numbers and 14.",
     "method": {"title": "Add a value", "steps": [["Old total: mean × how many.", "5 × 4 = 20"], ["New total and new count.", "20 + 10 = 30, 5 values"], ["New mean.", "30 ÷ 5 = 6"]]},
     "ido": {"q": "The mean of 4 numbers is 5. A fifth number, 10, is added. What is the new mean?", "steps": ["20", "30, 5 values", "6"], "graph": TWR([4, 6, 5, 5, 10], 6, new=[4])},
     "wedo": {"q": "The mean of 5 numbers is 8. A sixth number, 14, is added. What is the new mean?", "steps": ["40", "54, 6 values", "9"], "graph": TWR([6, 9, 8, 10, 7, 14], 9, new=[5])}},
    {"change": "six numbers.",
     "method": {"title": "Remove a value", "steps": [["Old total.", "6 × 5 = 30"], ["New total and new count.", "30 − 2 = 28, 4 values"], ["New mean.", "28 ÷ 4 = 7"]]},
     "ido": {"q": "The mean of 5 numbers is 6. The number 2 is removed. What is the new mean?", "steps": ["30", "28, 4 values", "7"], "graph": TWR([2, 7, 8, 6, 7], 6)},
     "wedo": {"q": "The mean of 6 numbers is 7. The number 12 is removed. What is the new mean?", "steps": ["42", "30, 5 values", "6"], "graph": TWR([12, 5, 6, 7, 4, 8], 7)}},
    {"change": "a value equal to the mean.",
     "method": {"title": "Up, down or the same?", "steps": [["Find the mean.", "5"], ["Compare the new value with the mean.", "9 is bigger"], ["Decide.", "up"]]},
     "ido": {"q": "The mean of 3, 5 and 7 is 5. The number 9 is added. Does the mean go up, down or stay the same?", "steps": ["5", "9 > 5", "up"], "graph": TWR([3, 5, 7, 9], 5, new=[3])},
     "wedo": {"q": "The mean of 10, 12, 14 and 16 is 13. The number 13 is added. Does the mean go up, down or stay the same?", "steps": ["13", "13 = 13", "the same"], "graph": TWR([10, 12, 14, 16, 13], 13, new=[4])}}],
   "cloze": {"text": "When a value is added, both the {total} and the {count} change. A new value {above} the mean makes the mean go up. A new value {equal} to the mean leaves it the same.",
             "extra": ["below", "range", "halve"]},
   "mcqs": [
    {"q": "The mean of 4 numbers is 10. The number 20 is added. What is the new mean?", "opts": ["12", "15", "10", "30"], "ans": "A",
     "why": ["✓ 60 ÷ 5", "(10 + 20) ÷ 2", "Didn't change it", "Added"], "notes": "B: averaging the mean and the new value."},
    {"q": "The mean of 5 numbers is 8. Removing which number would make the mean go up?", "opts": ["3", "8", "10", "12"], "ans": "A",
     "why": ["✓ below the mean", "Equal: no change", "Above: mean goes down", "Above: mean goes down"], "notes": "C/D: thinking removing big values raises the mean."}],
   "miscons": [
    {"who": "Leo", "task": "The mean of 4 numbers is 5. A fifth number, 10, is added. Find the new mean.",
     "lines": ["the mean is 5", "the new number is 10", "so the new mean is (5 + 10) ÷ 2 = 7.5"], "wrong": 2,
     "why": "Leo treated the old mean as one value. It stands for 4 values with a total of 20.",
     "fix": ["the total is 5 × 4 = 20", "the new total is 20 + 10 = 30", "so the new mean is 30 ÷ 5 = 6"],
     "notes": "Ask: how many values does the 5 stand for?"}],
   "activity": {"title": "Add or remove data", "mins": 7,
    "tiers": {"green": [
       {"q": "The mean of 3 numbers is 6. A fourth number, 10, is added. What is the new mean?", "a": "7"},
       {"q": "The mean of 4 numbers is 8. A fifth number, 3, is added. What is the new mean?", "a": "7"},
       {"q": "Look at the towers. The orange tower of 8 cubes is added to the other three. What is the new mean?", "a": "5"}],
     "yellow": [
       {"q": "The mean of 5 numbers is 9. The number 1 is removed. What is the new mean?", "a": "11"},
       {"q": "The mean age of 4 children is 9. Their teacher, aged 34, joins them. What is the new mean age?", "a": "14"},
       {"q": "The mean of 6 numbers is 10. Two numbers, 4 and 8, are removed. What is the new mean?", "a": "12"}],
     "red": [
       {"q": "The mean of 9 numbers is 20. Three new numbers, each 10, are added. What is the new mean?", "a": "17.5"},
       {"q": "The mean of 9 numbers is 4. The number 16 is added. What is the new mean?", "a": "5.2"},
       {"q": "A team of 11 has a mean age of 25. A 36-year-old player is replaced by a 25-year-old. What is the new mean age?", "a": "24"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "The mean of 4 numbers is 6. The number 1 is added. What is the new mean?", "opts": ["5", "3.5", "6", "7"], "ans": "A", "fs": "28",
    "why": ["✓ 25 ÷ 5", "(6 + 1) ÷ 2", "No change", "Wrong direction"], "notes": "B: averaging two values."}},
  {"short": "Missing data", "title": "Missing data and two groups", "los": "Objective 2", "sectionAnim": "groups",
   "concept": {"title": "Compare the totals",
    "points": ["Before and after: find both totals. The difference is the value added or removed.",
               "To combine two groups, add their totals and divide by the total number of values.",
               "Don't just average the two means: the groups may be different sizes."],
    "key": "Totals, not means.",
    "graph": C2,
    "notes": "Ask: 4 numbers with mean 5, then 5 numbers with mean 6. What was added?"},
   "pairs": [
    {"change": "seven numbers.",
     "method": {"title": "Find the value added", "steps": [["Total before.", "5 × 4 = 20"], ["Total after.", "6 × 5 = 30"], ["The difference was added.", "30 − 20 = 10"]]},
     "ido": {"q": "The mean of 4 numbers is 5. A fifth number is added and the mean becomes 6. What number was added?", "steps": ["20", "30", "10"], "graph": C2},
     "wedo": {"q": "The mean of 6 numbers is 8. A seventh number is added and the mean becomes 9. What number was added?", "steps": ["48", "63", "15"], "graph": ROWS(8, 6, 9, 7)}},
    {"change": "eight numbers.",
     "method": {"title": "Find the value removed", "steps": [["Total before.", "6 × 5 = 30"], ["Total after.", "7 × 4 = 28"], ["The difference was removed.", "30 − 28 = 2"]]},
     "ido": {"q": "The mean of 5 numbers is 6. One number is removed and the mean becomes 7. What number was removed?", "steps": ["30", "28", "2"], "graph": ROWS(6, 5, 7, 4)},
     "wedo": {"q": "The mean of 8 numbers is 15. One number is removed and the mean becomes 16. What number was removed?", "steps": ["120", "112", "8"], "graph": ROWS(15, 8, 16, 7)}},
    {"change": "two classes.",
     "method": {"title": "The mean of two groups", "steps": [["First total.", "3 × 150 = 450"], ["Second total.", "2 × 140 = 280"], ["Add totals, divide by everyone.", "730 ÷ 5 = 146"]]},
     "ido": {"q": "3 boys have a mean height of 150 cm. 2 girls have a mean height of 140 cm. What is the mean height of all 5?", "steps": ["450", "280", "146 cm"], "graph": ROWS(150, 3, 140, 2, l1="Boys", l2="Girls")},
     "wedo": {"q": "Class A: 20 students with a mean of 6 merits. Class B: 10 students with a mean of 9 merits. What is the mean for all 30?", "steps": ["120", "90", "7"], "graph": bmod([("Class A", [(120, "20 × 6", "accent3")]), ("Class B", [(90, "10 × 9", "accent1")])])}}],
   "cloze": {"text": "If the mean changes, compare the totals {before} and after. The {difference} is the value added or removed. To combine two groups, add their {totals} and divide by the total number of values. Don't just {average} the two means.",
             "extra": ["multiply", "range", "double"]},
   "mcqs": [
    {"q": "The mean of 3 numbers is 4. A fourth number is added and the mean becomes 5. What number was added?", "opts": ["8", "5", "1", "20"], "ans": "A",
     "why": ["✓ 20 − 12", "That's the new mean", "5 − 4", "That's the new total"], "notes": "C: subtracting the means."},
    {"q": "Group A: 2 people with a mean of 10. Group B: 8 people with a mean of 5. What is the mean of all 10?", "opts": ["6", "7.5", "15", "5"], "ans": "A",
     "why": ["✓ 60 ÷ 10", "Averaged the means", "Added the means", "Group B's mean"], "notes": "B: ignoring group sizes."}],
   "miscons": [
    {"who": "Zoe", "task": "3 boys have a mean height of 150 cm. 2 girls have a mean height of 140 cm. Find the mean height of all 5.",
     "lines": ["the boys' mean is 150 cm", "the girls' mean is 140 cm", "so the mean of all 5 is (150 + 140) ÷ 2 = 145 cm"], "wrong": 2,
     "why": "Zoe averaged the two means, but there are more boys than girls. Use the totals.",
     "fix": ["the boys' total is 3 × 150 = 450 cm", "the girls' total is 2 × 140 = 280 cm", "so the mean of all 5 is 730 ÷ 5 = 146 cm"],
     "notes": "Ask: should 3 boys and 2 girls count equally?"}],
   "activity": {"title": "Missing data and two groups", "mins": 7,
    "tiers": {"green": [
       {"q": "The mean of 3 numbers is 6. A fourth number is added and the mean becomes 7. What number was added?", "a": "10"},
       {"q": "The mean of 4 numbers is 5. One number is removed and the mean becomes 4. What number was removed?", "a": "8"},
       {"q": "Look at the bar model. What number was added?", "a": "8"}],
     "yellow": [
       {"q": "The mean of 5 numbers is 8. A sixth number is added and the mean becomes 9. What number was added?", "a": "14"},
       {"q": "The mean age of 4 children is 10. When their mum joins them, the mean age becomes 14. How old is their mum?", "a": "30"},
       {"q": "Group A: 4 people with a mean of 10. Group B: 6 people with a mean of 15. What is the mean of all 10?", "a": "13"}],
     "red": [
       {"q": "The mean of 6 numbers is 12. Two equal numbers are added and the mean becomes 13. What is each new number?", "a": "16"},
       {"q": "Class A has 12 students with a mean of 70. Class B has 18 students. The mean of all 30 is 76. What is the mean of Class B?", "a": "80"},
       {"q": "The mean of 7 numbers is 9. One number is changed from 5 to x and the mean becomes 10. Find x.", "a": "12"}]},
    "graph": {"tier": "green", **GB}},
   "problem": {"title": "The cricket average",
    "context": "Priya's mean score over 9 cricket matches is 32 runs. Her highest score ever is 100 runs.",
    "question": "(a) What must she score in her 10th match to raise her mean to 35? (b) Could one more match raise her mean to 40?",
    "think": ["What is her total now?", "What total does a mean of 35 over 10 matches need?", "What would a mean of 40 need?"],
    "graph": PROB,
    "answer": ["(a) 10 × 35 = 350 and 9 × 32 = 288, so she needs 350 − 288 = 62.", "(b) No: she would need 400 − 288 = 112, more than she has ever scored."],
    "notes": "Ask: why does one big score matter less after 50 matches?"},
   "hinge": {"q": "Group A: 3 people with a mean of 4. Group B: 1 person who scored 8. What is the mean of all 4?", "opts": ["5", "6", "12", "20"], "ans": "A", "fs": "28",
    "why": ["✓ 20 ÷ 4", "Averaged 4 and 8", "Added the means", "That's the total"], "notes": "B: averaging the means."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: what is the mean of the towers?", "6"],
             ["LO1", "Chart 1: a tower of 11 is added. What is the new mean?", "7"],
             ["LO2", "Table 2: what is the total for Year 7?", "120"],
             ["LO2", "Table 2: what is the total for Year 8?", "130"],
             ["LO1", "Chart 1: the 3 tower is removed. What is the new mean?", "7"]],
  "silver": [["LO2", "Table 2: what is the mean for all 25 students?", "10"],
             ["LO1", "Chart 1: a tower of 6 is added. What happens to the mean?", "It stays 6"],
             ["LO2", "Chart 1: a tower is added and the mean becomes 8. How tall is it?", "16"],
             ["LO1", "Chart 1: the 9 tower is removed. What is the new mean?", "5"],
             ["LO2", "Table 2: why isn't the mean of everyone (8 + 13) ÷ 2 = 10.5?", "The groups are different sizes"]],
  "gold": [["LO2", "Table 2: 5 more Year 8 students join and the Year 8 mean stays 13. What is the mean of all 30?", "10.5"],
           ["LO2", "Chart 1: two equal towers are added and the mean becomes 7. How tall is each?", "9"],
           ["LO1", "Chart 1: which one tower would you remove to raise the mean the most?", "The 3"],
           ["LO2", "Table 2: one Year 7 score was recorded as 8. Correcting it raises the Year 7 mean to 9. What should it have been?", "23"],
           ["LO1", "Chart 1: the 9 is replaced by a 1. What is the new mean?", "4"]]},
 "exitA": [{"q": "The mean of 4 numbers is 6. A fifth number, 11, is added. What is the new mean?", "a": "7"},
           {"q": "The mean of 3 numbers is 5. A fourth number is added and the mean becomes 6. What number was added?", "a": "9"}],
 "exitB": [{"q": "The mean of 4 numbers is 7. A fifth number, 2, is added. What is the new mean?", "a": "6"},
           {"q": "The mean of 3 numbers is 4. A fourth number is added and the mean becomes 6. What number was added?", "a": "12"}],
 "plenary": {"q": "Why can't you just average two means?",
   "follow": "Next lesson: finding the mean from a frequency table.",
   "graph": C2,
   "notes": "The groups can be different sizes: use the totals."},
}
save(Ld, "u9-l7")
