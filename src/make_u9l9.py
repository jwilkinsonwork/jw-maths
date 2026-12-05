# Builds u9-l9.json: Year 8 Unit 9 Lesson 9, Mode, median and range
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

def SORTED(vals, label=None, med=True, cross=False):
    s = sorted(vals); n = len(s)
    hl = ([n // 2] if n % 2 else [n // 2 - 1, n // 2]) if med else None
    cr = [i for i in range(n) if (i < (n - 1) // 2 or i > n // 2)] if cross else None
    return cards(s, hl=hl, cross=cr, label=label)

C1 = SORTED([7, 3, 9, 3, 5], label="in order: 3, 3, 5, 7, 9")
C2 = bc(["Ann", "Ben", "Cal", "Dee", "Eve"], [20, 22, 23, 25, 110], xt="Person", yt="Salary (£1000s)", ystep=20, line={"y": 40, "t": "mean"})
GA = cards([8, 3, 6, 1, 9])
GB = cards([14, 12, 15, 61, 13])
PROB = cards([4, 5, 5, 6, 8, 10, 46], label="pocket money (£) for 7 friends")

Ld = {
 "id": "U9-L9", "unit": "Year 8 · Univariate data", "title": "Mode, median and range",
 "objectives": [
  {"n": "1", "short": "Find them", "head": "Find the mode, median and range",
   "text": "I can find the mode, the median and the range, and explain that the range measures spread, not an average.",
   "pos": "Be able to find the mode, median and range of a set of data; understand that the range is a measure of spread", "cycle": "Part 1"},
  {"n": "2", "short": "Outliers", "head": "Outliers: which average?",
   "text": "I can spot an outlier, see how it changes the mean and median, and choose the best average.",
   "pos": "Understand the effect of outliers on the mean and median; be able to choose an appropriate average", "cycle": "Part 2"}],
 "timing": TIMING("find the mode, median and range", "choose an average when there are outliers"), "pace": PACE,
 "resources": "Exit ticket B slips. Number cards for ordering, if you have them.",
 "prereq": [
  {"title": "Ordering numbers", "remind": "Smallest to largest, including negatives.", "eg": "−3, −1, 2, 5"},
  {"title": "Halfway between", "remind": "Add and halve.", "eg": "between 4 and 7: 11 ÷ 2 = 5.5"},
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "50 ÷ 5 = 10"}],
 "explore": {"title": "the average cards",
  "intro": "Change the cards. They sort themselves, and the median is highlighted. Then press Make an outlier.",
  "prompts": ["Which averages change when you make an outlier? Which don't?",
              "Can you change the cards without changing the median?",
              "Make the mean and the median equal.",
              "Why isn't the range an average?"]},
 "keywords": [KW["mode"], KW["median"], KW["range"], KW["outlier"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L8 Means from frequency tables", "q": "Goals: 0 goals in 2 matches, 1 in 5 matches, 2 in 3 matches. How many goals were scored altogether?", "a": "11"},
  {"tag": "LAST WEEK · U9 L5 The mean", "q": "Find the mean of 4, 8, 9 and 3.", "a": "6"},
  {"tag": "LAST MONTH · U8 L5 Unitary method", "q": "5 apples cost £1.50. How much do 8 apples cost?", "a": "£2.40"},
  {"tag": "LAST YEAR · Y7 U10 L5 Forming shapes from midpoints", "q": "What is the y-coordinate of the midpoint of (0, 0) and (6, 4)?", "a": "2"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Find them", "title": "Find the mode, median and range", "los": "Objective 1", "sectionAnim": "mmr",
   "concept": {"title": "Three new measures",
    "points": ["The mode is the most common value. The median is the middle value once the data is in order.",
               "With an even number of values, the median is halfway between the middle two.",
               "The range is largest − smallest. It measures spread: it is not an average."],
    "key": "Order first. Mode: most. Median: middle. Range: spread.",
    "graph": C1,
    "notes": "Ask: 3, 3, 5, 7, 9. Which value is the mode? The median? What is the range?"},
   "pairs": [
    {"change": "six values.",
     "method": {"title": "Mode and range", "steps": [["Order the data.", "2, 4, 5, 8, 8"], ["Mode: the most common.", "8"], ["Range: largest − smallest.", "8 − 2 = 6"]]},
     "ido": {"q": "Find the mode and the range of 4, 8, 2, 8, 5.", "steps": ["2, 4, 5, 8, 8", "8", "6"], "graph": cards([4, 8, 2, 8, 5])},
     "wedo": {"q": "Find the mode and the range of 12, 15, 9, 15, 20, 11.", "steps": ["9, 11, 12, 15, 15, 20", "15", "11"], "graph": cards([12, 15, 9, 15, 20, 11])}},
    {"change": "seven values.",
     "method": {"title": "Median (odd)", "steps": [["Order the data.", "3, 3, 5, 7, 9"], ["Cross off from both ends.", "3, 3 | 7, 9"], ["The middle one.", "5"]]},
     "ido": {"q": "Find the median of 7, 3, 9, 3, 5.", "steps": ["3, 3, 5, 7, 9", "cross off 2 each end", "5"], "graph": SORTED([7, 3, 9, 3, 5], cross=True)},
     "wedo": {"q": "Find the median of 14, 9, 21, 6, 18, 11, 9.", "steps": ["6, 9, 9, 11, 14, 18, 21", "cross off 3 each end", "11"], "graph": cards([14, 9, 21, 6, 18, 11, 9])}},
    {"change": "six values.",
     "method": {"title": "Median (even)", "steps": [["Order the data.", "2, 4, 7, 9"], ["Two values in the middle.", "4 and 7"], ["Halfway between them.", "(4 + 7) ÷ 2 = 5.5"]]},
     "ido": {"q": "Find the median of 4, 9, 2, 7.", "steps": ["2, 4, 7, 9", "4 and 7", "5.5"], "graph": SORTED([4, 9, 2, 7], cross=True)},
     "wedo": {"q": "Find the median of 10, 3, 8, 6, 12, 5.", "steps": ["3, 5, 6, 8, 10, 12", "6 and 8", "7"], "graph": cards([10, 3, 8, 6, 12, 5])}}],
   "cloze": {"text": "The {mode} is the most common value. Before finding the median, put the data in {order}. With an even number of values, the median is {halfway} between the middle two. The {range} measures spread, so it is not an average.",
             "extra": ["mean", "total", "biggest"]},
   "mcqs": [
    {"q": "What is the range of 4, 11, 7, 2, 9?", "opts": ["9", "2 to 11", "11", "7"], "ans": "A",
     "why": ["✓ 11 − 2", "The range is one number", "The largest", "The middle"], "notes": "B: giving the interval, not the difference."},
    {"q": "What is the median of 9, 2, 6, 4?", "opts": ["5", "6", "5.25", "4"], "ans": "A",
     "why": ["✓ (4 + 6) ÷ 2", "Didn't order: 2, 6 are middle in the list", "That's the mean", "One middle value only"], "notes": "B: not ordering first."}],
   "miscons": [
    {"who": "Leo", "task": "Find the median of 7, 3, 9, 3, 5.",
     "lines": ["the numbers are 7, 3, 9, 3, 5", "the middle one is 9", "so the median is 9"], "wrong": 1,
     "why": "Leo didn't put the numbers in order first. The median is the middle value of the ordered data.",
     "fix": ["in order: 3, 3, 5, 7, 9", "the middle one is 5", "so the median is 5"],
     "notes": "Ask: would the median change if I wrote the list backwards?"}],
   "activity": {"title": "Find the mode, median and range", "mins": 7,
    "tiers": {"green": [
       {"q": "What is the mode of 3, 7, 7, 2, 9?", "a": "7"},
       {"q": "What is the range of 12, 4, 9, 15, 6?", "a": "11"},
       {"q": "Look at the cards. What is the median?", "a": "6"}],
     "yellow": [
       {"q": "What is the median of 15, 8, 12, 20, 9, 11?", "a": "11.5"},
       {"q": "The temperatures were −3, 5, 2, −1 and 7 °C. What is the range?", "a": "10 °C"},
       {"q": "What is the median of 5, 2, 8, 5, 4, 6, 5, 1?", "a": "5"}],
     "red": [
       {"q": "Five whole numbers have a mode of 4, a median of 6 and a range of 8. The smallest is 4. What is the largest?", "a": "12"},
       {"q": "In order, four numbers are 3, 8, x and 10. The median is 8.5. Find x.", "a": "9"},
       {"q": "The range of 6, 11, 3 and x is 12. x is the largest. Find x.", "a": "15"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "What is the median of 12, 5, 9, 3, 7, 10?", "opts": ["8", "9", "7", "7.67"], "ans": "A", "fs": "28",
    "why": ["✓ (7 + 9) ÷ 2", "Didn't order", "One middle value", "That's the mean"], "notes": "B: middle of the unordered list."}},
  {"short": "Outliers", "title": "Outliers: which average?", "los": "Objective 2", "sectionAnim": "outlier",
   "concept": {"title": "One value can pull the mean",
    "points": ["An outlier is a value much bigger or smaller than the rest.",
               "An outlier pulls the mean towards it. The median and mode hardly move.",
               "Choose the average that best represents the data: often the median when there is an outlier, the mode for the most popular choice."],
    "key": "Outlier? The median is usually more typical.",
    "graph": C2,
    "notes": "The mean salary is £40 000, but four of the five earn £25 000 or less. Ask: is £40 000 typical?"},
   "pairs": [
    {"change": "six values.",
     "method": {"title": "Mean or median?", "steps": [["Find the mean.", "50 ÷ 5 = 10"], ["Find the median.", "5"], ["Which is typical?", "the median: 30 pulls the mean up"]]},
     "ido": {"q": "Find the mean and the median of 4, 5, 5, 6, 30. Which is more typical?", "steps": ["10", "5", "median"], "graph": cards([4, 5, 5, 6, 30], hl=[4])},
     "wedo": {"q": "Find the mean and the median of 12, 14, 15, 15, 16, 66. Which is more typical?", "steps": ["23", "15", "median"], "graph": cards([12, 14, 15, 15, 16, 66], hl=[5])}},
    {"change": "shoe sizes.",
     "method": {"title": "Choose the average", "steps": [["Is there an outlier?", "900"], ["What is the average for?", "a typical price"], ["Choose.", "median: £170 000"]]},
     "ido": {"q": "House prices (£1000s): 150, 160, 170, 175, 900. Which average best represents a typical price?", "steps": ["900 is an outlier", "a typical price", "median"], "graph": bc(["A", "B", "C", "D", "E"], [150, 160, 170, 175, 900], xt="House", yt="Price (£1000s)", ystep=100)},
     "wedo": {"q": "A shop sold shoes in sizes 5, 6, 6, 6, 7, 8, 9. Which average tells the shop which size to stock most?", "steps": ["no outlier", "the most popular size", "mode"], "graph": cards([5, 6, 6, 6, 7, 8, 9], hl=[1, 2, 3])}},
    {"change": "a mistake in the data.",
     "method": {"title": "Remove the outlier", "steps": [["Spot the outlier.", "46"], ["Total without it.", "12 + 13 + 14 + 15 = 54"], ["New mean.", "54 ÷ 4 = 13.5"]]},
     "ido": {"q": "Times (s): 12, 13, 14, 15, 46. Which time is an outlier? What is the mean without it?", "steps": ["46", "54", "13.5"], "graph": cards([12, 13, 14, 15, 46], cross=[4])},
     "wedo": {"q": "Heights (cm): 150, 152, 155, 158, 160, 99. One was measured wrongly. Which? What is the mean without it?", "steps": ["99", "775", "155"], "graph": cards([150, 152, 155, 158, 160, 99], cross=[5])}}],
   "cloze": {"text": "An {outlier} is a value much bigger or smaller than the rest. It pulls the {mean} towards it, but the {median} hardly moves. For the most popular choice, use the {mode}.",
             "extra": ["range", "total", "frequency"]},
   "mcqs": [
    {"q": "Which average is most affected by an outlier?", "opts": ["The mean", "The median", "The mode", "None of them"], "ans": "A",
     "why": ["✓ it uses every value", "Only the middle matters", "Only the most common matters", "The mean is affected"], "notes": "Ask: why does the mean move?"},
    {"q": "Data: 2, 3, 3, 4, 50. Which is the most typical value?", "opts": ["3", "12.4", "48", "50"], "ans": "A",
     "why": ["✓ the median and the mode", "The mean: pulled up by 50", "The range", "The outlier"], "notes": "B: the mean isn't typical here."}],
   "miscons": [
    {"who": "Mia", "task": "Find a typical value for 4, 5, 5, 6, 30.",
     "lines": ["4 + 5 + 5 + 6 + 30 = 50", "50 ÷ 5 = 10", "so a typical value is 10"], "wrong": 2,
     "why": "Mia's mean is right, but four of the five values are 6 or less. The outlier, 30, pulls the mean up. The median, 5, is more typical.",
     "fix": ["4 + 5 + 5 + 6 + 30 = 50", "50 ÷ 5 = 10, but 30 is an outlier", "so a typical value is the median, 5"],
     "notes": "Ask: how many values are close to 10?"}],
   "activity": {"title": "Outliers: which average?", "mins": 7,
    "tiers": {"green": [
       {"q": "Which value is an outlier: 7, 8, 6, 31, 9?", "a": "31"},
       {"q": "What is the mean of 2, 3, 4, 5, 26?", "a": "8"},
       {"q": "Look at the cards. Which card is the outlier?", "a": "61"}],
     "yellow": [
       {"q": "Five salaries (£1000s): 20, 22, 23, 25, 110. What is the mean salary in £1000s?", "a": "40"},
       {"q": "Times (s): 12, 13, 14, 15, 46. What is the mean without the outlier?", "a": "13.5"},
       {"q": "For 5, 6, 6, 7, 31, how much bigger is the mean than the median?", "a": "5"}],
     "red": [
       {"q": "In order, four numbers are 8, 9, 11 and x. The median is 10 and the mean is 15. Find x.", "a": "32"},
       {"q": "Five numbers are 3, 4, 5, 6 and x, where x is the largest. The mean is 3 more than the median. Find x.", "a": "22"},
       {"q": "Six numbers have a mean of 15. An outlier of 50 is removed. What is the new mean?", "a": "8"}]},
    "graph": {"tier": "green", **GB}},
   "problem": {"title": "Typical pocket money",
    "context": "Seven friends get £4, £5, £5, £6, £8, £10 and £46 pocket money a week.",
    "question": "(a) What is the mean? (b) What is the median? (c) Which average best describes a typical amount?",
    "think": ["Add them, then share.", "They're already in order: which is the middle?", "Is any value an outlier?"],
    "graph": PROB,
    "answer": ["(a) 84 ÷ 7 = £12", "(b) £6", "(c) The median: £46 pulls the mean up, and six of the seven get £10 or less."],
    "notes": "Ask: if you wanted to persuade a parent to give more, which average would you quote?"},
   "hinge": {"q": "Data: 3, 4, 4, 5, 34. Which average best represents the data?", "opts": ["The median", "The mean", "The range", "The largest value"], "ans": "A", "fs": "28",
    "why": ["✓ 34 is an outlier", "Pulled up to 10", "Not an average", "The outlier"], "notes": "C: the range isn't an average."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: what is the mode?", "15"],
             ["LO1", "Chart 1: what is the range?", "16"],
             ["LO1", "Chart 1: what is the median?", "15"],
             ["LO2", "Table 2: which time is an outlier?", "36"],
             ["LO1", "Table 2: what is the mode?", "14"]],
  "silver": [["LO1", "Table 2: what is the median?", "14.5"],
             ["LO2", "Table 2: what is the mean?", "18"],
             ["LO2", "Table 2: what is the mean without the outlier?", "14.4"],
             ["LO1", "Table 2: what is the range?", "23"],
             ["LO2", "Table 2: which average best describes a typical time? Why?", "The median: 36 pulls the mean up"]],
  "gold": [["LO2", "Table 2: what is the range without the outlier?", "3"],
           ["LO1", "Chart 1: one more score of 9 is added. What is the new median?", "13.5"],
           ["LO2", "Chart 1: the 25 is changed to 95. Which of the mean, median, mode and range change?", "The mean and the range"],
           ["LO1", "Write 5 numbers with a mode of 4, a median of 5 and a range of 6.", "e.g. 4, 4, 5, 8, 10"],
           ["LO2", "Table 2: take out the 36. What time would a new runner need so the mean of the six times is 14?", "12"]]},
 "exitA": [{"q": "What is the median of 9, 4, 7, 2, 6?", "a": "6"},
           {"q": "What is the mean of 3, 4, 4, 5, 34?", "a": "10"}],
 "exitB": [{"q": "What is the median of 8, 3, 10, 5, 1?", "a": "5"},
           {"q": "What is the mean of 2, 5, 5, 6, 37?", "a": "11"}],
 "plenary": {"q": "When is the median a better average than the mean?",
   "follow": "Next lesson: what happens to the mean, median, mode and range when the data changes.",
   "graph": C2,
   "notes": "When there's an outlier pulling the mean."},
}
save(Ld, "u9-l9")
