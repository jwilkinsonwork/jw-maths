# Builds u9-l11.json: Year 8 Unit 9 Lesson 11, Averages from bar charts and frequency tables
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

def BAR(head, data, ystep=1, hl=None):
    cats = [str(v) for v, _ in data]
    cols = [("accent2" if hl is not None and i in hl else "accent1") for i in range(len(data))]
    return bc(cats, [f for _, f in data], xt=head, yt="Frequency", ystep=ystep, colors=cols)
def RT(head, data, run=True, hl=None):
    rows, c = [], 0
    for v, f in data:
        c += f; rows.append([v, f] + ([c] if run else []))
    return tbl([head, "Frequency"] + (["Running total"] if run else []), rows, hl=hl)

PETS = [(0, 3), (1, 6), (2, 5), (3, 4), (4, 2)]
SIB = [(0, 4), (1, 5), (2, 8), (3, 2), (4, 1)]
SHOES = [(3, 1), (4, 4), (5, 8), (6, 5), (7, 0), (8, 2)]
GOALS = [(0, 3), (1, 7), (2, 4), (3, 4), (4, 2)]
SCORES = [(1, 4), (2, 7), (3, 5), (4, 3), (5, 1)]
AGES = [(11, 5), (12, 4), (13, 6), (14, 4), (16, 1)]
C1 = BAR("Pets", PETS, hl=[1])
C2 = RT("Score", SCORES, hl=[1])
GA = BAR("Goals", [(0, 2), (1, 3), (2, 4), (3, 7), (4, 1)])
GB = RT("Score", [(1, 3), (2, 2), (3, 4), (4, 2)], run=False)
PROB = bc(["4", "5", "6", "7", "8"], None, series=[{"name": "Shop A", "vals": [2, 5, 9, 3, 1]}, {"name": "Shop B", "vals": [1, 3, 4, 8, 4]}], xt="Shoe size", yt="Pairs sold", ystep=1)

Ld = {
 "id": "U9-L11", "unit": "Year 8 · Univariate data", "title": "Averages from charts and tables",
 "objectives": [
  {"n": "1", "short": "Bar charts", "head": "Averages from bar charts",
   "text": "I can find the mode, median, range and mean from a bar chart.",
   "pos": "Be able to find averages and the range from a bar chart of ungrouped data", "cycle": "Part 1"},
  {"n": "2", "short": "Frequency tables", "head": "Averages from frequency tables",
   "text": "I can find the mode, median and range from a frequency table, using a running total for the median.",
   "pos": "Be able to find averages and the range from an ungrouped frequency table", "cycle": "Part 2"}],
 "timing": TIMING("find averages from bar charts", "find averages from frequency tables"), "pace": PACE,
 "resources": "Exit ticket B slips. Rulers for reading bar heights.",
 "prereq": [
  {"title": "Mode, median, range", "remind": "Most common; middle; largest − smallest.", "eg": "3, 3, 5, 7, 9: 3, 5, 6"},
  {"title": "Median position", "remind": "(n + 1) ÷ 2.", "eg": "20 values: between the 10th and 11th"},
  {"title": "Mean from a table", "remind": "Σ value × frequency ÷ Σ frequency.", "eg": "36 ÷ 20 = 1.8"}],
 "explore": {"title": "the chart reader",
  "intro": "Change the bars. The running total, the mode, the median, the range and the mean update.",
  "prompts": ["Is the mode the tallest bar's height, or its value?",
              "Make a bar 0. Does the range change? When does it?",
              "Use the running total to explain where the median is.",
              "Make the mode, median and mean all different."]},
 "keywords": [KW["mode"], KW["median"], KW["range"], KW["frequency table"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L10 Changing mean, median, mode and range", "q": "Some data has a mean of 7. Every value is doubled. What is the new mean?", "a": "14"},
  {"tag": "LAST WEEK · U9 L7 A changing mean", "q": "The mean of 3 numbers is 5. A fourth number, 9, is added. What is the new mean?", "a": "6"},
  {"tag": "LAST MONTH · U8 L7 Inverse proportion (1)", "q": "4 workers take 6 days to build a wall. How many days would 8 workers take?", "a": "3"},
  {"tag": "LAST YEAR · Y7 U10 L7 Equations of lines", "q": "What is the y-intercept of y = 2x + 5?", "a": "5"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Bar charts", "title": "Averages from bar charts", "los": "Objective 1", "sectionAnim": "barsavg",
   "concept": {"title": "Values along, frequencies up",
    "points": ["The values are along the bottom. The bar heights are the frequencies.",
               "Mode: the value with the tallest bar. Range: the largest value with a bar − the smallest.",
               "Median: count along the bars to the middle position."],
    "key": "Answers are values, not bar heights.",
    "graph": C1,
    "notes": "Ask: the tallest bar reaches 6. Is the mode 6?"},
   "pairs": [
    {"change": "siblings.",
     "method": {"title": "The mode", "steps": [["Find the tallest bar.", "height 6"], ["Read its value below.", "1 pet"], ["The mode is the value.", "1"]]},
     "ido": {"q": "What is the modal number of pets?", "steps": ["height 6", "1 pet", "1"], "graph": C1},
     "wedo": {"q": "What is the modal number of siblings?", "steps": ["height 8", "2 siblings", "2"], "graph": BAR("Siblings", SIB)}},
    {"change": "a bar of 0.",
     "method": {"title": "The range", "steps": [["Smallest value with a bar.", "0"], ["Largest value with a bar.", "4"], ["Subtract.", "4 − 0 = 4"]]},
     "ido": {"q": "What is the range of the number of pets?", "steps": ["0", "4", "4"], "graph": BAR("Pets", PETS)},
     "wedo": {"q": "What is the range of the shoe sizes?", "steps": ["3", "8", "5"], "graph": BAR("Shoe size", SHOES)}},
    {"change": "goals.",
     "method": {"title": "The median", "steps": [["Total frequency.", "3 + 6 + 5 + 4 + 2 = 20"], ["Middle position.", "between the 10th and 11th"], ["Count along the bars.", "3, 9, 14: both are 2"]]},
     "ido": {"q": "What is the median number of pets?", "steps": ["20", "10th and 11th", "2"], "graph": BAR("Pets", PETS)},
     "wedo": {"q": "What is the median number of goals?", "steps": ["20", "10th and 11th", "1 and 2: 1.5"], "graph": BAR("Goals", GOALS)}}],
   "cloze": {"text": "On a bar chart, the {values} are along the bottom and the bar heights are the {frequencies}. The mode is the value with the {tallest} bar. To find the median, count along the bars to the {middle} position.",
             "extra": ["shortest", "mean", "range"]},
   "mcqs": [
    {"q": "A bar chart shows 1 child: 4 families, 2: 9, 3: 5, 4: 2. What is the mode?", "opts": ["2", "9", "4", "3"], "ans": "A",
     "why": ["✓ the value with the tallest bar", "That's the frequency", "Most values?", "The middle value"], "notes": "B: giving the bar height."},
    {"q": "Same bar chart. What is the range of the number of children?", "opts": ["3", "7", "4", "2"], "ans": "A",
     "why": ["✓ 4 − 1", "9 − 2: the frequencies", "The largest value", "The mode"], "notes": "B: range of the frequencies."}],
   "miscons": [
    {"who": "Kai", "task": "Find the mode from the bar chart of pets.",
     "lines": ["the tallest bar reaches 6", "6 is the biggest frequency", "so the mode is 6"], "wrong": 2,
     "why": "6 is how many people, not how many pets. The mode is the value under the tallest bar.",
     "fix": ["the tallest bar reaches 6", "it is the bar for 1 pet", "so the mode is 1 pet"],
     "notes": "Ask: does anyone have 6 pets?"}],
   "activity": {"title": "Averages from bar charts", "mins": 7,
    "tiers": {"green": [
       {"q": "A bar chart shows 0 pets: 5, 1 pet: 8, 2 pets: 4, 3 pets: 3. What is the modal number of pets?", "a": "1"},
       {"q": "A bar chart shows scores from 2 to 9, with every bar above zero. What is the range of the scores?", "a": "7"},
       {"q": "Look at the bar chart. What is the modal number of goals?", "a": "3"}],
     "yellow": [
       {"q": "A bar chart shows 0: 2, 1: 5, 2: 6, 3: 4, 4: 3. What is the median?", "a": "2"},
       {"q": "A bar chart shows 1: 5, 2: 2, 3: 2, 4: 1. What is the median?", "a": "1.5"},
       {"q": "A bar chart shows 1: 2, 2: 5, 3: 3. What is the mean?", "a": "2.1"}],
     "red": [
       {"q": "A bar chart of 15 values shows 1: 3, 2: x, 3: 4, 4: 2. Find x.", "a": "6"},
       {"q": "A bar chart shows 0: 4, 1: 6, 2: x, 3: 2. The mode is 2, and only 2. What is the smallest x can be?", "a": "7"},
       {"q": "A bar chart of goals shows 0: 5, 1: 4, 2: 3, 3: k. The median is 1. What is the largest k can be?", "a": "5"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "Bars: 1 goal: 7, 2 goals: 3, 3 goals: 5. What is the mode?", "opts": ["1", "7", "3", "2"], "ans": "A", "fs": "28",
    "why": ["✓ value under the tallest bar", "That's the frequency", "Two possible slips", "The middle value"], "notes": "B: bar height."}},
  {"short": "Frequency tables", "title": "Averages from frequency tables", "los": "Objective 2", "sectionAnim": "tableavg",
   "concept": {"title": "Add a running total",
    "points": ["Mode: the value with the biggest frequency. Range: largest value − smallest value.",
               "A running total adds the frequencies as you go down: 4, 11, 16, 19, 20.",
               "The median is the value where the running total first reaches the middle position."],
    "key": "Run the total to find the middle.",
    "graph": C2,
    "notes": "20 values: the 10th and 11th. The running total passes 10 at score 2, so the median is 2."},
   "pairs": [
    {"change": "ages.",
     "method": {"title": "Mode and range", "steps": [["Biggest frequency.", "7"], ["Its value.", "score 2"], ["Range: largest − smallest value.", "5 − 1 = 4"]]},
     "ido": {"q": "Find the mode and the range of the scores.", "steps": ["7", "2", "4"], "graph": RT("Score", SCORES, run=False)},
     "wedo": {"q": "Find the mode and the range of the ages.", "steps": ["6", "13", "16 − 11 = 5"], "graph": RT("Age", AGES, run=False)}},
    {"change": "ages again.",
     "method": {"title": "Median with a running total", "steps": [["Total frequency and middle position.", "20: 10th and 11th"], ["Running total.", "4, 11, …"], ["Where it first passes the middle.", "score 2"]]},
     "ido": {"q": "What is the median score?", "steps": ["10th and 11th", "4, 11", "2"], "graph": C2},
     "wedo": {"q": "What is the median age?", "steps": ["10th and 11th", "5, 9, 15", "13"], "graph": RT("Age", AGES)}},
    {"change": "the ages.",
     "method": {"title": "Compare the averages", "steps": [["Mean.", "50 ÷ 20 = 2.5"], ["Median.", "2"], ["Difference.", "0.5"]]},
     "ido": {"q": "How much bigger is the mean score than the median score?", "steps": ["2.5", "2", "0.5"], "graph": RT("Score", SCORES, run=False)},
     "wedo": {"q": "What is the difference between the mean age and the median age?", "steps": ["253 ÷ 20 = 12.65", "13", "0.35"], "graph": RT("Age", AGES, run=False)}}],
   "cloze": {"text": "In a frequency table, the mode is the value with the biggest {frequency}. A {running} total adds the frequencies as you go. The median is the value where it first reaches the {middle} position. The range uses the {values}, not the frequencies.",
             "extra": ["mean", "smallest", "bars"]},
   "mcqs": [
    {"q": "Table: 1: 2, 2: 3, 3: 6, 4: 1. What is the mode?", "opts": ["3", "6", "2", "4"], "ans": "A",
     "why": ["✓ frequency 6", "That's the frequency", "The middle of the frequencies?", "The largest value"], "notes": "B: frequency, not value."},
    {"q": "Same table. What is the median?", "opts": ["3", "2.5", "4.5", "6"], "ans": "A",
     "why": ["✓ running total 2, 5, 11: 6th and 7th are 3", "The middle of 1 to 4", "Middle of the frequencies", "A frequency"], "notes": "B: the middle of the values column."}],
   "miscons": [
    {"who": "Mia", "task": "Scores: 1: 4, 2: 7, 3: 5, 4: 3, 5: 1. Find the median score.",
     "lines": ["the frequencies are 4, 7, 5, 3, 1", "the middle frequency is 5", "so the median is 5"], "wrong": 1,
     "why": "Mia found the middle of the frequency column. The median is the middle of the 20 scores, found with a running total.",
     "fix": ["there are 20 scores: the 10th and 11th are the middle", "running total: 4, 11, …", "so the 10th and 11th are both 2: the median is 2"],
     "notes": "Ask: does anyone score 5 here more than once?"}],
   "activity": {"title": "Averages from frequency tables", "mins": 7,
    "tiers": {"green": [
       {"q": "A table shows 0: 4, 1: 9, 2: 5, 3: 2. What is the mode?", "a": "1"},
       {"q": "A table shows 3: 2, 4: 6, 5: 7, 6: 1. What is the range?", "a": "3"},
       {"q": "Look at the table. What is the median score?", "a": "3"}],
     "yellow": [
       {"q": "A table shows 1: 5, 2: 8, 3: 4, 4: 3. What is the median?", "a": "2"},
       {"q": "A table shows 0: 6, 1: 4, 2: 5, 3: 5. What is the median?", "a": "1.5"},
       {"q": "A table shows 1: 4, 2: 6, 3: 6, 4: 4. What is the mean?", "a": "2.5"}],
     "red": [
       {"q": "A table shows 1: 3, 2: 5, 3: x, 4: 2. The mode is 3 and the median is 3. What is the smallest x can be?", "a": "7"},
       {"q": "A table shows 0: 2, 1: 5, 2: 5, 3: 8. Four more people with a value of 3 are added. What is the new median?", "a": "2.5"},
       {"q": "A table shows 1: 2, 2: x, 3: 4. The mean is 2.2. Find x.", "a": "4"}]},
    "graph": {"tier": "green", **GB}},
   "problem": {"title": "Which shop sells bigger shoes?",
    "context": "Two shoe shops each sold 20 pairs on Saturday. The bar chart shows the sizes.",
    "question": "(a) What is the modal size for Shop A? (b) What is the median size for Shop B? (c) Which shop sells bigger shoes on average?",
    "think": ["Tallest bar for Shop A: which size?", "Shop B's running total: 1, 4, 8, 16, 20.", "Compare the medians (or the means)."],
    "graph": PROB,
    "answer": ["(a) Size 6", "(b) The 10th and 11th are both size 7, so the median is 7.", "(c) Shop B: its median is 7, Shop A's is 6 (Shop A's running total: 2, 7, 16)."],
    "notes": "Ask: would the means tell the same story?"},
   "hinge": {"q": "Table: 1: 6, 2: 2, 3: 3. What is the median?", "opts": ["1", "2", "3", "6"], "ans": "A", "fs": "28",
    "why": ["✓ 6th value: running total 6", "Middle of the values", "Middle of the frequencies?", "A frequency"], "notes": "B: middle of the value column."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: what is the modal number of goals?", "1"],
             ["LO1", "Chart 1: what is the range of the goals?", "4"],
             ["LO2", "Table 2: what is the modal number of siblings?", "1"],
             ["LO2", "Table 2: what is the range of the number of siblings?", "5"],
             ["LO1", "Chart 1: how many matches were played?", "20"]],
  "silver": [["LO1", "Chart 1: what is the median number of goals?", "1.5"],
             ["LO2", "Table 2: what is the median number of siblings?", "1"],
             ["LO1", "Chart 1: what is the mean number of goals?", "1.65"],
             ["LO2", "Table 2: what is the mean number of siblings?", "1.5"],
             ["LO2", "Table 2: why is the range 5, not 9 − 1 = 8?", "The range uses the values, not the frequencies"]],
  "gold": [["LO1", "Chart 1: how many more 4-goal matches would make the median 2?", "1"],
           ["LO2", "Table 2: the person with 5 siblings leaves. What is the new range?", "3"],
           ["LO1", "Chart 1: which is biggest: the mean, the median or the mode?", "The mean (1.65)"],
           ["LO2", "Table 2: what frequency for 2 siblings would make the median 2?", "10 or more"],
           ["LO1", "Chart 1: explain why the mode is 1, not 6.", "6 is a frequency; the value with the tallest bar is 1"]]},
 "exitA": [{"q": "A bar chart shows 0: 2, 1: 7, 2: 4, 3: 1. What is the mode?", "a": "1"},
           {"q": "A table shows 1: 3, 2: 4, 3: 2. What is the median?", "a": "2"}],
 "exitB": [{"q": "A bar chart shows 0: 5, 1: 3, 2: 8, 3: 4. What is the mode?", "a": "2"},
           {"q": "A table shows 1: 2, 2: 2, 3: 5. What is the median?", "a": "3"}],
 "plenary": {"q": "How is reading a mode from a bar chart different from reading a frequency?",
   "follow": "Next lesson: the 'average' Year 8 student.",
   "graph": C1,
   "notes": "Answers are values (along the bottom), not bar heights."},
}
save(Ld, "u9-l11")
