# Builds u9-l6.json: Year 8 Unit 9 Lesson 6, Using the mean
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

COLS = ["accent1", "accent3", "accent2", "accent4"]
def seg(n, t, c): return (n, t, c)
def bm(rows, brace=None, top=None): return bmod(rows, brace=brace, top=top)
def meanrow(m, n, lab="Mean"): return (lab, [seg(m, m, "accent3") for _ in range(n)])
C1 = bm([("Values", [seg(3, 3, "accent1"), seg(7, 7, "accent2"), seg(5, 5, "accent4"), seg(9, 9, "accent5")]), meanrow(6, 4)], brace="total = 24")
P1A = bm([meanrow(6, 4, "Bags (kg)")], brace="total = ?")
P1B = bm([meanrow(8, 5, "Books (£)")], brace="total = ?")
P2A = bm([meanrow(15, 4, "Team A"), meanrow(13, 5, "Team B")])
P2B = bm([("Class X", [seg(120, "20 × 6", "accent3")]), ("Class Y", [seg(120, "24 × 5", "accent1")])])
P3A = bm([meanrow(8, 5), ("Values", [seg(6, 6, "accent1"), seg(9, 9, "accent2"), seg(7, 7, "accent4"), seg(18, "? + ?", "accent5")])], brace="total = 40")
P3B = bm([meanrow(5, 6), ("Values", [seg(3, 3, "accent1"), seg(8, 8, "accent2"), seg(2, 2, "accent4"), seg(6, 6, "accent1"), seg(11, "? + ?", "accent5")])], brace="total = 30")
GA = bm([meanrow(7, 5)], brace="total = ?")
C2 = bc(["A", "B", "C", "D", "E"], [1, 2, 2, 3, 4], xt="Family", yt="Children", ystep=1, cubes=True, line={"y": 2.4, "t": "mean"})
SETS = lambda rows: tbl(["Set", "Numbers", "Total"], rows)
PROB = bc(["1", "2", "3", "4", "5"], None, series=[{"name": "Amy", "vals": [6, 7, 6, 7, 6]}, {"name": "Ben", "vals": [10, 2, 10, 1, 9]}], xt="Practice", yt="Score", ystep=2)

Ld = {
 "id": "U9-L6", "unit": "Year 8 · Univariate data", "title": "Using the mean",
 "objectives": [
  {"n": "1", "short": "Totals", "head": "Total = mean × how many",
   "text": "I can use a bar model to find totals from means, and compare groups of different sizes.",
   "pos": "Be able to use total = mean × number of values; be able to represent the mean with a bar model; compare totals of groups", "cycle": "Part 1"},
  {"n": "2", "short": "Limits", "head": "What the mean can't tell you",
   "text": "I can interpret a decimal mean, and explain why the mean can't tell us the original data.",
   "pos": "Understand that a mean need not be a possible value; understand that different data sets can share a mean; understand that the mean doesn't show spread", "cycle": "Part 2"}],
 "timing": TIMING("use totals and bar models", "explain the limits of the mean"), "pace": PACE,
 "resources": "Exit ticket B slips. Squared paper for bar models.",
 "prereq": [
  {"title": "The mean", "remind": "Total ÷ how many.", "eg": "3, 5, 10: 18 ÷ 3 = 6"},
  {"title": "Dividing into decimals", "remind": "Keep dividing past the point.", "eg": "6 ÷ 4 = 1.5"},
  {"title": "Bar models", "remind": "Equal boxes for equal parts.", "eg": "4 boxes of 6 make 24"}],
 "explore": {"title": "same mean, different data",
  "intro": "Build some towers. Press Shuffle to move cubes around without changing the total. Watch the mean.",
  "prompts": ["Press Shuffle a few times. What stays the same? What changes?",
              "If I only tell you the mean, can you work out the towers?",
              "Make a set whose mean is not a whole number.",
              "Make two sets with the same mean but very different towers."]},
 "keywords": [KW["mean"], KW["bar model"], KW["average"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L5 The mean", "q": "Find the mean of 6, 9 and 12.", "a": "9"},
  {"tag": "LAST WEEK · U9 L2 Data collection", "q": "A tally has 4 gates and 3 single marks. What is the frequency?", "a": "23"},
  {"tag": "LAST MONTH · U8 L2 Introduction to conversion", "q": "1 inch is about 2.5 cm. About how many cm is 8 inches?", "a": "20 cm"},
  {"tag": "LAST YEAR · Y7 U10 L2 Line segments", "q": "A line segment goes from (1, 2) to (1, 9). How long is it?", "a": "7"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Totals", "title": "Total = mean × how many", "los": "Objective 1", "sectionAnim": "totals",
   "concept": {"title": "The mean in a bar model",
    "points": ["A bar model shows the mean as equal boxes, one for each value.",
               "All the boxes together are the total: total = mean × how many values.",
               "To compare groups of different sizes, compare their totals, not just their means."],
    "key": "Mean × how many = total.",
    "graph": C1,
    "notes": "Ask: four values with a mean of 6. What do they add up to?"},
   "pairs": [
    {"change": "five books.",
     "method": {"title": "Total from the mean", "steps": [["Draw one box per value, each worth the mean.", "4 boxes of 6"], ["Multiply.", "6 × 4"], ["Total, with units.", "24 kg"]]},
     "ido": {"q": "The mean weight of 4 bags is 6 kg. What is the total weight?", "steps": ["4 boxes of 6", "6 × 4", "24 kg"], "graph": P1A},
     "wedo": {"q": "The mean cost of 5 books is £8. What is the total cost?", "steps": ["5 boxes of 8", "8 × 5", "£40"], "graph": P1B}},
    {"change": "classes of 20 and 24.",
     "method": {"title": "Compare totals", "steps": [["First total.", "15 × 4 = 60"], ["Second total.", "13 × 5 = 65"], ["Compare the totals.", "Team B"]]},
     "ido": {"q": "Team A has 4 players with a mean of 15 points. Team B has 5 players with a mean of 13 points. Which team scored more points altogether?", "steps": ["60", "65", "Team B"], "graph": P2A},
     "wedo": {"q": "Class X: 20 students with a mean of 6 merits. Class Y: 24 students with a mean of 5 merits. Which class has more merits altogether?", "steps": ["120", "120", "the same"], "graph": P2B}},
    {"change": "six values.",
     "method": {"title": "What's left for the rest", "steps": [["Total: mean × how many.", "8 × 5 = 40"], ["Add the values you know.", "6 + 9 + 7 = 22"], ["What's left is shared by the rest.", "40 − 22 = 18"]]},
     "ido": {"q": "The mean of 5 numbers is 8. Three of them are 6, 9 and 7. What do the other two add up to?", "steps": ["40", "22", "18"], "graph": P3A},
     "wedo": {"q": "The mean of 6 numbers is 5. Four of them are 3, 8, 2 and 6. What do the other two add up to?", "steps": ["30", "19", "11"], "graph": P3B}}],
   "cloze": {"text": "If you know the mean, multiply it by the {number} of values to get the {total}. A bar model shows the mean as {equal} boxes. To compare groups of different sizes, compare their {totals}, not just their means.",
             "extra": ["divide", "biggest", "range"]},
   "mcqs": [
    {"q": "The mean weight of 5 parcels is 3 kg. What is their total weight?", "opts": ["15 kg", "8 kg", "0.6 kg", "3 kg"], "ans": "A",
     "why": ["✓ 3 × 5", "Added", "Divided", "That's the mean"], "notes": "C: dividing by habit."},
    {"q": "Team A: 3 players, mean 20 points. Team B: 4 players, mean 16 points. Which team scored more altogether?", "opts": ["Team B", "Team A", "The same", "You can't tell"], "ans": "A",
     "why": ["✓ 64 against 60", "Bigger mean, smaller total", "60 and 64 differ", "Totals come from the means"], "notes": "B: comparing means."}],
   "miscons": [
    {"who": "Ben", "task": "Team A has 4 players with a mean of 15 points. Team B has 5 players with a mean of 13. Which team scored more points altogether?",
     "lines": ["Team A's mean is 15", "Team B's mean is 13", "so Team A scored more points altogether"], "wrong": 2,
     "why": "Ben compared the means, but the teams are different sizes. The totals are 15 × 4 = 60 and 13 × 5 = 65.",
     "fix": ["Team A's total is 15 × 4 = 60", "Team B's total is 13 × 5 = 65", "so Team B scored more points altogether"],
     "notes": "Ask: which team has more players?"}],
   "activity": {"title": "Total = mean × how many", "mins": 7,
    "tiers": {"green": [
       {"q": "The mean weight of 4 bags is 5 kg. What is the total weight?", "a": "20 kg"},
       {"q": "The mean cost of 6 pens is £2. How much do they cost altogether?", "a": "£12"},
       {"q": "Look at the bar model. The mean of the 5 values is 7. What is the total?", "a": "35"}],
     "yellow": [
       {"q": "Team A: 4 players with a mean of 12 points. Team B: 3 players with a mean of 15 points. How many more points did Team A score altogether?", "a": "3"},
       {"q": "The mean of 5 numbers is 9. Three of them are 7, 10 and 6. What do the other two add up to?", "a": "22"},
       {"q": "3 boys have a mean height of 150 cm and 2 girls have a mean height of 140 cm. What is the total height of all 5?", "a": "730 cm"}],
     "red": [
       {"q": "5 friends have a mean of £12 each. One friend gives all of her £20 to the other 4. What is the mean amount of the other 4 now?", "a": "£15"},
       {"q": "Ella's mean over 5 tests is 14. Her mean over the first 3 tests is 12. What is her mean over the last 2 tests?", "a": "17"},
       {"q": "Sam needs a total of 100 points over 8 rounds. After 5 rounds his mean is 11. What mean does he need over the last 3 rounds?", "a": "15"}]},
    "graph": {"tier": "green", **GA}},
   "hinge": {"q": "The mean of 4 numbers is 7. Two of them are 5 and 9. What do the other two add up to?", "opts": ["14", "7", "28", "21"], "ans": "A", "fs": "28",
    "why": ["✓ 28 − 14", "That's the mean", "That's the total", "Took 7 from 28"], "notes": "C: stopping at the total."}},
  {"short": "Limits", "title": "What the mean can't tell you", "los": "Objective 2", "sectionAnim": "limits",
   "concept": {"title": "A mean is not a value",
    "points": ["A mean can be a decimal, even when every value is a whole number: 2.4 children per family.",
               "Lots of different data sets have the same mean, so you can't work out the data from the mean.",
               "The mean doesn't show how spread out the data is."],
    "key": "The mean represents the data; it doesn't replace it.",
    "graph": C2,
    "notes": "Ask: does any family have 2.4 children? So what does 2.4 mean?"},
   "pairs": [
    {"change": "goals in 4 matches.",
     "method": {"title": "A decimal mean", "steps": [["Total.", "1 + 2 + 2 + 3 + 4 = 12"], ["Divide by how many.", "12 ÷ 5"], ["Keep the decimal: don't round.", "2.4"]]},
     "ido": {"q": "Five families have 1, 2, 2, 3 and 4 children. What is the mean number of children?", "steps": ["12", "12 ÷ 5", "2.4"], "graph": C2},
     "wedo": {"q": "A player scores 3, 0, 2 and 1 goals in four matches. What is the mean?", "steps": ["6", "6 ÷ 4", "1.5"], "graph": bc(["1", "2", "3", "4"], [3, 0, 2, 1], xt="Match", yt="Goals", ystep=1, cubes=True)}},
    {"change": "four numbers with a mean of 3.",
     "method": {"title": "Which data could it be?", "steps": [["Total: mean × how many.", "5 × 3 = 15"], ["Check each set's total.", "A 15, B 15, C 16"], ["More than one set fits.", "A and B"]]},
     "ido": {"q": "Three numbers have a mean of 5. Which sets could they be?", "steps": ["15", "A 15, B 15, C 16", "A and B"], "graph": SETS([["A", "4, 5, 6", "?"], ["B", "2, 3, 10", "?"], ["C", "5, 5, 6", "?"]])},
     "wedo": {"q": "Four numbers have a mean of 3. Which sets could they be?", "steps": ["12", "A 12, B 13, C 12", "A and C"], "graph": SETS([["A", "1, 2, 4, 5", "?"], ["B", "3, 3, 3, 4", "?"], ["C", "0, 0, 6, 6", "?"]])}},
    {"change": "two shops.",
     "method": {"title": "Same mean, different spread", "steps": [["First mean.", "30 ÷ 3 = 10"], ["Second mean.", "30 ÷ 3 = 10"], ["Same mean: look at the values.", "A is more consistent"]]},
     "ido": {"q": "Player A scores 10, 10 and 10. Player B scores 0, 0 and 30. Compare their means. Who is more consistent?", "steps": ["10", "10", "Player A"], "graph": bc(["1", "2", "3"], None, series=[{"name": "A", "vals": [10, 10, 10]}, {"name": "B", "vals": [0, 0, 30]}], xt="Game", yt="Points", ystep=5)},
     "wedo": {"q": "Shop X sells 20, 20, 20 and 20 cakes a day. Shop Y sells 5, 35, 10 and 30. Compare their means. Which is more consistent?", "steps": ["20", "20", "Shop X"], "graph": bc(["Mon", "Tue", "Wed", "Thu"], None, series=[{"name": "X", "vals": [20, 20, 20, 20]}, {"name": "Y", "vals": [5, 35, 10, 30]}], xt="Day", yt="Cakes", ystep=5)}}],
   "cloze": {"text": "A mean can be a {decimal}, even when every value is a whole number. Many different data sets can have the same {mean}, so you can't work out the {original} data from it. The mean doesn't show how {spread} out the data is.",
             "extra": ["round", "mode", "bigger"]},
   "mcqs": [
    {"q": "What is the mean of 1, 2, 2 and 2?", "opts": ["1.75", "2", "7", "1.5"], "ans": "A",
     "why": ["✓ 7 ÷ 4", "Rounded, or picked the mode", "That's the total", "Divided wrongly"], "notes": "B: rounding to a 'possible' value."},
    {"q": "Three numbers have a mean of 4. Which could NOT be the numbers?", "opts": ["4, 4, 5", "2, 4, 6", "0, 0, 12", "3, 4, 5"], "ans": "A",
     "why": ["✓ total 13, not 12", "Total 12", "Total 12", "Total 12"], "notes": "C: zeros are allowed."}],
   "miscons": [
    {"who": "Mia", "task": "Four people have 1, 0, 2 and 3 pets. Find the mean number of pets.",
     "lines": ["1 + 0 + 2 + 3 = 6", "6 ÷ 4 = 1.5", "you can't have half a pet, so the mean is 2"], "wrong": 2,
     "why": "A mean doesn't have to be a possible value. It represents the data: 1.5 pets each if the pets were shared equally. Don't round it.",
     "fix": ["1 + 0 + 2 + 3 = 6", "6 ÷ 4 = 1.5", "so the mean is 1.5 pets"],
     "notes": "Ask: is the mean one of the people?"}],
   "activity": {"title": "What the mean can't tell you", "mins": 7,
    "tiers": {"green": [
       {"q": "Find the mean of 1, 2, 4 and 3.", "a": "2.5"},
       {"q": "A player scores 3, 0, 2, 1 and 2 goals in five matches. What is the mean?", "a": "1.6"},
       {"q": "Look at the bar chart. What is the mean number of pets?", "a": "1.5"}],
     "yellow": [
       {"q": "Three numbers have a mean of 6. Which set could it be? A: 5, 6, 8. B: 2, 6, 10. C: 6, 6, 7.", "a": "B"},
       {"q": "Player A scores 8, 8, 8, 8. Player B scores 0, 16, 2, 14. Both have the same mean. What is it?", "a": "8"},
       {"q": "5 families have a mean of 2.4 children. How many children are there altogether?", "a": "12"}],
     "red": [
       {"q": "Three different positive whole numbers have a mean of 5. What is the biggest any of them could be?", "a": "12"},
       {"q": "The mean of 4 whole numbers is 2.5. What is their total?", "a": "10"},
       {"q": "The mean of 5 numbers is 4.2. Four of them are 3, 5, 6 and 2. What is the fifth?", "a": "5"}]},
    "graph": {"tier": "green", **bc(["A", "B", "C", "D"], [1, 0, 2, 3], xt="Person", yt="Pets", ystep=1, cubes=True)}},
   "problem": {"title": "The penalty taker",
    "context": "A coach must pick a penalty taker. In five practices, Amy scored 6, 7, 6, 7 and 6 out of 10. Ben scored 10, 2, 10, 1 and 9.",
    "question": "(a) What is Amy's mean score? (b) What is Ben's mean score? (c) Which player is more consistent?",
    "think": ["Add each player's scores.", "Do the means tell them apart?", "Look at how spread out the scores are."],
    "graph": PROB,
    "answer": ["(a) 32 ÷ 5 = 6.4", "(b) 32 ÷ 5 = 6.4", "(c) Amy: her scores stay close to 6.4. Ben's go from 1 to 10."],
    "notes": "Ask: who would you pick for a must-score penalty? Who for a long shot?"},
   "hinge": {"q": "Five numbers have a mean of 3.6. What is their total?", "opts": ["18", "0.72", "3.6", "8.6"], "ans": "A", "fs": "28",
    "why": ["✓ 3.6 × 5", "Divided", "That's the mean", "Added"], "notes": "B: dividing."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: the mean of the 5 bags is 6 kg. What is their total weight?", "30 kg"],
             ["LO1", "Chart 1: how heavy is the missing bag?", "5 kg"],
             ["LO1", "Table 2: what is the Red group's total score?", "50"],
             ["LO1", "Table 2: what is the Blue group's total score?", "66"],
             ["LO2", "Chart 1: what is the mean of the four bags we know?", "6.25 kg"]],
  "silver": [["LO1", "Table 2: which group scored more altogether? By how many?", "Blue, by 16"],
             ["LO2", "Give 4 whole-number scores with a mean of 12.5.", "e.g. 10, 12, 13, 15"],
             ["LO1", "Table 2: what is the total score of both groups together?", "116"],
             ["LO2", "Chart 1: take out the 9 kg bag. What is the mean of the other 4?", "5.25 kg"],
             ["LO1", "Chart 1: a 6th bag makes the total 36 kg. How heavy is it?", "6 kg"]],
  "gold": [["LO2", "Could every Red student have scored 12.5 if scores are whole numbers? Explain.", "No: a mean needn't be a possible score"],
           ["LO1", "One more person joins Blue and the Blue total becomes 80. What did they score?", "14"],
           ["LO2", "Give two different sets of 4 bag weights with a mean of 6.25 kg.", "e.g. 4, 9, 5, 7 and 6, 6, 6, 7"],
           ["LO1", "A 5th person joins Red. What is the least whole-number score that gives Red a bigger total than Blue?", "17"],
           ["LO2", "Explain why you can't find each Red score from Table 2.", "Many sets of 4 scores have a total of 50"]]},
 "exitA": [{"q": "The mean cost of 4 drinks is £3. What is the total cost?", "a": "£12"},
           {"q": "Find the mean of 1, 2, 4 and 4.", "a": "2.75"}],
 "exitB": [{"q": "The mean weight of 5 parcels is 4 kg. What is their total weight?", "a": "20 kg"},
           {"q": "Find the mean of 1, 1, 3 and 4.", "a": "2.25"}],
 "plenary": {"q": "What can the mean tell you, and what can't it?",
   "follow": "Next lesson: what happens to the mean when data is added or taken away.",
   "graph": PROB,
   "notes": "It gives the total (× how many). It can't give the data or the spread."},
}
save(Ld, "u9-l6")
