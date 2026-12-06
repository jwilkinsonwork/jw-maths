# Builds u10-l2.json: Year 8 Unit 10 Lesson 2, Representing bivariate data (scatter graphs)
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

REVP = [(1, 30), (2, 40), (3, 40), (4, 55), (5, 55), (6, 65), (7, 70), (8, 80), (9, 85)]
def REV(**k): return sc(REVP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, **k)
ICEP = [(5, 10), (10, 20), (10, 15), (15, 30), (20, 45), (20, 40), (25, 55), (30, 70), (25, 60), (30, 65)]
def ICE(**k): return sc(ICEP, "Temperature (°C)", "Ice creams sold", 0, 30, 0, 80, 5, 10, minor={"y": 2}, **k)
HSP = [(152, 150), (160, 163), (147, 145), (158, 157), (165, 166), (143, 141), (170, 172), (155, 153)]
HS = sc(HSP, "Height (cm)", "Arm span (cm)", 135, 175, 135, 175, 5, 5, hl=[0])
CARP = [(1, 18), (2, 16), (2, 14), (3, 13), (4, 12), (5, 9), (6, 10), (7, 6), (8, 5), (9, 4)]
CARS = sc(CARP, "Age (years)", "Price (£1000s)", 0, 10, 0, 20, 1, 2, hl=[5])
# Part 2 shared graph: practice and scores, Dan plotted wrong (6, 30 instead of 6, 35), Fin (9, 45) missing
PRP = [(2, 15), (3, 20), (5, 30), (6, 30), (8, 40)]
PRAC = sc(PRP, "Practice (hours)", "Score", 0, 10, 0, 50, 1, 10, minor={"y": 2})
PRAC_T = "Practice (hours): 2, 3, 5, 6, 8, 9. Scores: 15, 20, 30, 35, 40, 45."
# blank-ish axes for plotting I do / We do
REV3 = sc([(1, 30), (2, 40), (7, 70)], "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2})
ICE3 = sc([(5, 10), (15, 30), (30, 70)], "Temperature (°C)", "Ice creams sold", 0, 30, 0, 80, 5, 10, minor={"y": 2})
SCALE1 = tbl(["Student", "A", "B", "C", "D", "E"], [["Score", 12, 35, 58, 71, 87]])
SCALE2 = tbl(["Dog", "A", "B", "C", "D", "E"], [["Mass (kg)", 4, 11, 19, 26, 33]])
CHK1 = sc([(1, 20), (3, 35), (4, 40), (6, 45), (7, 60)], "Hours of sleep", "Reaction score", 0, 8, 0, 70, 1, 10, minor={"y": 2})
CHK2 = sc([(10, 4), (20, 6), (30, 9), (40, 11), (50, 12)], "Minutes of practice", "Goals scored", 0, 60, 0, 14, 10, 2, minor={"x": 2})
ZARA = sc([(145, 142), (150, 152), (155, 153), (160, 158), (162, 165), (168, 167), (172, 175)], "Height (cm)", "Arm span (cm)", 135, 180, 135, 180, 5, 5)

def one(pt): return sc([pt], "Hours", "Score", 0, 6, 0, 50, 1, 10, minor={"y": 2}, aspect=1.0)

Ld = {
 "id": "U10-L2", "unit": "Year 8 · Bivariate data", "title": "Representing bivariate data",
 "objectives": [
  {"n": "1", "short": "Read scatter graphs", "head": "Read a scatter graph",
   "text": "I can read a scatter graph: each cross is one person or object, measured on two variables.",
   "pos": "Understand bivariate data can be represented in a scatter diagram; each point shows how a single object is measured according to two variables; scatter graphs only represent quantitative data; interpret data in a scatter chart", "cycle": "Part 1"},
  {"n": "2", "short": "Plot scatter graphs", "head": "Plot a scatter graph",
   "text": "I can plot a scatter graph from a table, choosing a sensible scale for each axis.",
   "pos": "Be able to plot data in a scatter chart", "cycle": "Part 2"}],
 "timing": TIMING("read a scatter graph", "plot a scatter graph"), "pace": PACE,
 "resources": "Squared paper or graph paper for plotting. Exit ticket B slips.",
 "prereq": [
  {"title": "Coordinates", "remind": "Go across first, then up.", "eg": "(3, 5): 3 across, 5 up"},
  {"title": "Reading a scale", "remind": "Work out what one small square is worth: the gap between labels ÷ the number of squares.", "eg": "0 to 10 in 2 squares: each square is 5"},
  {"title": "Bivariate data", "remind": "Two connected values for each person or object.", "eg": "each student's hours revising and test score"}],
 "explore": {"title": "plot it yourself",
  "intro": "Each row of the table is one person. Tap the grid to plot each person's cross, then press Check.",
  "prompts": ["Which axis does the first value go on?", "What is one small square worth on each axis?", "Press New data. Can you plot all six without a mistake?", "Look at your finished crosses. What pattern do you see?"]},
 "keywords": [KW["scatter graph"], KW["bivariate data"], KW["quantitative data"], KW["axis"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L1 Univariate and bivariate data", "q": "A vet records the age and the mass of each of 14 dogs. How many values are recorded altogether?", "a": "28"},
  {"tag": "LAST WEEK · U9 L10 Changing mean, median, mode and range", "q": "Some data has a mean of 12. Every value is increased by 5. What is the new mean?", "a": "17"},
  {"tag": "LAST MONTH · U8 L10 Generalising proportion", "q": "y is directly proportional to x. y = 15 when x = 5. Find k in y = kx.", "a": "3"},
  {"tag": "LAST YEAR · Y7 U11 L2 Describing area", "q": "A rectangle is 8 cm long and 5 cm wide. What is its area?", "a": "40 cm²"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Read scatter graphs", "title": "Read a scatter graph", "los": "Objective 1", "sectionAnim": "plotin",
   "concept": {"title": "One cross, one person",
    "points": ["A scatter graph shows bivariate data. Each cross is one person or object.",
               "The cross goes across to its first value and up to its second value. Ava is 152 cm tall with an arm span of 150 cm: her cross (ringed) is at (152, 150).",
               "Only quantitative data (numbers) can go on a scatter graph. You can't plot favourite colour."],
    "key": "Across for the first variable, up for the second.",
    "graph": HS,
    "notes": "The zigzag on each axis means the scale doesn't start at 0. Ask: which cross is the tallest student? What is their arm span?"},
   "pairs": [
    {"change": "a different graph and scale.",
     "method": {"title": "Read a cross", "steps": [["Go straight down to the x-axis.", "6 hours"], ["Go straight across to the y-axis.", "65"], ["Check the scale: what is one square worth?", "5 marks"]]},
     "ido": {"q": "The ringed cross is one student. How many hours did they revise, and what did they score?", "steps": ["6 hours", "65", "score 65"], "graph": REV(hl=[5])},
     "wedo": {"q": "The ringed cross is one day. What was the temperature, and how many ice creams were sold?", "steps": ["20 °C", "45", "45 ice creams"], "graph": ICE(hl=[4])}},
    {"change": "start from the other axis.",
     "method": {"title": "Find a cross from one value", "steps": [["Find the value on its axis.", "8 hours"], ["Go up to the cross.", "the cross above 8"], ["Read across to the other axis.", "80"]]},
     "ido": {"q": "One student revised for 8 hours. What did they score?", "steps": ["8 hours", "up to the cross", "80"], "graph": REV()},
     "wedo": {"q": "On the day it was 15 °C, how many ice creams were sold?", "steps": ["15 °C", "up to the cross", "30"], "graph": ICE()}},
    {"change": "a different condition.",
     "method": {"title": "Count crosses", "steps": [["Find the value on the axis.", "60 on the score axis"], ["Imagine a line across from it.", "the line at 60"], ["Count the crosses beyond the line.", "4 above it"]]},
     "ido": {"q": "How many students scored more than 60?", "steps": ["60", "line across", "4"], "graph": REV(hz=[{"y": 60}])},
     "wedo": {"q": "On how many days were more than 40 ice creams sold?", "steps": ["40", "line across", "5"], "graph": ICE()}}],
   "cloze": {"text": "On a scatter graph each {cross} is one person or object. Its position across shows one {variable} and its position up shows the other. Scatter graphs can only show {quantitative} data, such as heights and ages.",
             "extra": ["bar", "line", "colour"]},
   "mcqs": [
    {"q": "Which of these can NOT be shown on a scatter graph?", "opts": ["Each student's favourite sport and height", "Each car's age and price", "Each day's temperature and rainfall", "Each student's height and arm span"], "ans": "A",
     "why": ["✓ favourite sport isn't a number", "Both are numbers", "Both are numbers", "Both are numbers"], "notes": "Scatter graphs need two quantitative (number) variables."},
    {"q": "The y-axis goes 0, 20, 40, 60 with 4 small squares between labels. A cross is 3 small squares above 40. What value is it?", "opts": ["55", "43", "70", "52"], "ans": "A",
     "why": ["✓ each square is 5", "Counted each square as 1", "Counted each square as 10", "Counted 3 squares as 12"], "notes": "B: always work out what one square is worth first."}],
   "miscons": [
    {"who": "Leo", "task": "Read the score of the ringed student.",
     "lines": ["the ringed cross is above 4 hours", "it is 7 small squares up", "each square is 1 mark, so the score is 7"], "wrong": 2,
     "why": "Leo didn't check the scale. The labels go up in 10s with 2 squares between, so each square is 5 marks.",
     "fix": ["the ringed cross is above 4 hours", "it is 7 small squares up", "each square is 5 marks, so the score is 35"],
     "graph": sc([(1, 15), (2, 25), (4, 35), (5, 40)], "Hours", "Score", 0, 6, 0, 50, 1, 10, minor={"y": 2}, hl=[2]),
     "notes": "Ask: what is the gap between labels? How many squares share it?"}],
   "activity": {"title": "Read a scatter graph", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. How many cars are shown?", "a": "10"},
       {"q": "Use the graph. The ringed cross is one car. How old is it?", "a": "5 years"},
       {"q": "Use the graph. How many cars are 2 years old?", "a": "2"}],
     "yellow": [
       {"q": "Use the graph. What is the price of the car that is 7 years old, in £1000s?", "a": "6"},
       {"q": "Use the graph. How many cars cost more than £12 000?", "a": "4"},
       {"q": "Use the graph. How old is the cheapest car?", "a": "9 years"}],
     "red": [
       {"q": "Use the graph. What is the mean price of the cars that are more than 6 years old, in £1000s?", "a": "5"},
       {"q": "Could each car's colour and price be shown on a scatter graph?", "a": "No: colour isn't a number"},
       {"q": "Use the graph. A new car, 3 years old and costing £15 000, is added. How many cars are both older and cheaper than it?", "a": "6"}]},
    "graph": {"tier": "green", **CARS}},
   "hinge": {"q": "On a graph of hours practised (across) and score (up), a cross is at (6, 35). What does it show?", "opts": ["A student who practised for 6 hours and scored 35", "A student who practised for 35 hours and scored 6", "6 students who scored 35", "A score of 6 out of 35"], "ans": "A", "fs": "26",
    "why": ["✓ across first, then up", "Swapped the values", "One cross is one student", "Not a fraction"], "notes": "B: reading up before across."}},
  {"short": "Plot scatter graphs", "title": "Plot a scatter graph", "los": "Objective 2", "sectionAnim": "plotting",
   "concept": {"title": "How to plot a scatter graph",
    "points": ["Put one variable across (the x-axis) and the other up (the y-axis). Label each axis with its units.",
               "Choose a scale that goes up in equal steps and fits all the data. Work out what one small square is worth.",
               "Plot each pair with a small cross ×. Don't join the crosses."],
    "key": "Label, scale, then one cross per row of the table.",
    "graph": REV(),
    "notes": "Point out the labels, the equal steps and that the crosses are not joined."},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Plot a pair", "steps": [["Find the first value on the x-axis.", "5 hours"], ["Go up to the second value.", "55: 1 square above 50"], ["Draw a small cross ×.", "at (5, 55)"]]},
     "ido": {"q": "Eli revised for 5 hours and scored 55. Plot his cross.", "steps": ["5", "55", "×"], "graph": REV3},
     "wedo": {"q": "On one day it was 25 °C and 60 ice creams were sold. Plot the cross.", "steps": ["25", "60", "×"], "graph": ICE3}},
    {"change": "different data.",
     "method": {"title": "Choose a scale", "steps": [["Find the largest value.", "87"], ["Share it between the squares you have.", "10 squares: 87 ÷ 10 ≈ 9"], ["Round up to an easy step: 1, 2, 5, 10, 20 …", "10 marks a square"]]},
     "ido": {"q": "These scores go on an axis with 10 squares, starting at 0. What should each square be worth?", "steps": ["87", "about 9", "10"], "graph": SCALE1},
     "wedo": {"q": "These masses go on an axis with 8 squares, starting at 0. What should each square be worth?", "steps": ["33", "about 4", "5"], "graph": SCALE2}},
    {"change": "a different graph to check.",
     "method": {"title": "Check a plot", "steps": [["Check each pair from the table.", "(4, 40) …"], ["Find the cross that's in the wrong place.", "4 hours is at 40, should be 45"], ["Say where it should go.", "(4, 45)"]]},
     "ido": {"q": "Hours of sleep: 1, 3, 4, 6, 7. Reaction scores: 20, 35, 45, 45, 60. One cross is wrong. Which one, and where should it be?", "steps": ["check each", "4 hours", "(4, 45)"], "graph": CHK1},
     "wedo": {"q": "Minutes: 10, 20, 30, 40, 50. Goals: 4, 6, 9, 10, 12. One cross is wrong. Which one, and where should it be?", "steps": ["check each", "40 minutes", "(40, 10)"], "graph": CHK2}}],
   "cloze": {"text": "To plot a scatter graph, put one variable on each {axis} and label it. Choose a {scale} that goes up in equal steps. Plot each pair with a small {cross}, and don't {join} the crosses.",
             "extra": ["bar", "line", "total"]},
   "mcqs": [
    {"q": "Which graph shows the pair (4, 30) plotted correctly?", "graphs": [one((3, 30)), one((4, 30)), one((4, 15)), one((4, 25))], "opts": ["A", "B", "C", "D"], "ans": "B",
     "why": ["1 too few across", "✓ 4 across, 30 up", "Counted each square as 10", "1 square short"], "notes": "C: each small square is 5, not 10."},
    {"q": "Masses go from 3 kg to 38 kg. The axis has 8 squares and starts at 0. What should each square be worth?", "opts": ["5 kg", "1 kg", "2 kg", "10 kg"], "ans": "A",
     "why": ["✓ 8 × 5 = 40", "Only reaches 8", "Only reaches 16", "Fits, but wastes half the axis"], "notes": "D: it fits, but the crosses would be squashed into the bottom half."}],
   "miscons": [
    {"who": "Mia", "task": "Minutes: 10, 20, 30, 40, 50. Goals: 4, 6, 9, 10, 12. Mia plots the graph.",
     "lines": ["x-axis: minutes, going up in 10s", "y-axis: goals, going up in 2s", "plot each pair, then join the crosses with lines"], "wrong": 2,
     "why": "The crosses are separate people or objects, so they mustn't be joined. A scatter graph shows only the crosses.",
     "fix": ["x-axis: minutes, going up in 10s", "y-axis: goals, going up in 2s", "plot each pair as a cross, and don't join them"],
     "notes": "Ask: what would a line between two players mean? (Nothing: there's no one in between.)"}],
   "activity": {"title": "Plot a scatter graph", "mins": 7,
    "tiers": {"green": [
       {"q": f"{PRAC_T} The graph is being drawn from this table. On the score axis, what is one small square worth?", "a": "5"},
       {"q": f"{PRAC_T} One student's cross is missing from the graph. How many hours did they practise?", "a": "9"},
       {"q": f"{PRAC_T} One cross is plotted in the wrong place. How many hours did that student practise?", "a": "6"}],
     "yellow": [
       {"q": "On the same graph, a new student practised for 4 hours and scored 25. How many small squares up from 0 should the cross go?", "a": "5"},
       {"q": "Which pair of variables can be shown on a scatter graph? A: each student's height and favourite colour. B: each phone's age and battery life. C: each pet's type and age.", "a": "B"},
       {"q": "Scores go from 6 to 93. The y-axis has 10 squares and starts at 0. What should each square be worth?", "a": "10"}],
     "red": [
       {"q": "Heights go from 152 cm to 178 cm. The x-axis starts at 150 and has 6 squares. Each square can be 1, 2, 5 or 10 cm. Which is the smallest step that fits all the heights?", "a": "5 cm"},
       {"q": "Lee plotted a scatter graph and joined the crosses with straight lines. Is that a mistake that changes what the graph shows?", "a": "Yes: a scatter graph shows separate crosses only"},
       {"q": "A finished scatter graph of practice and score has crosses rising from left to right. Which sentence is best? A: Every student who practised more scored more. B: Students who practised more tended to score more. C: Practising always gives 5 more marks an hour.", "a": "B"}]},
    "graph": {"tier": "green", **PRAC}},
   "problem": {"title": "Where does Zara go?",
    "context": "The graph shows seven students' heights and arm spans. Zara isn't on it yet. She is 4 cm taller than the shortest student. Her arm span is 2 cm less than the arm span of the student who is 160 cm tall.",
    "question": "(a) What is Zara's height? (b) What is her arm span? (c) Is Zara taller than the student whose arm span is 165 cm?",
    "think": ["Who is the shortest student? Read their height.", "Find 160 cm on the height axis and read the arm span.", "Find 165 on the arm span axis and read across to the height."],
    "graph": ZARA,
    "answer": ["(a) 145 + 4 = 149 cm", "(b) 158 − 2 = 156 cm, so her cross is at (149, 156).", "(c) No: that student is 162 cm tall."],
    "notes": "Ask students to plot Zara's cross in their books once they have both values."},
   "hinge": {"q": "Which graph shows the pair (2, 40) plotted correctly?", "graphs": [one((3, 40)), one((2, 20)), one((2, 35)), one((2, 40))], "opts": ["A", "B", "C", "D"], "ans": "D", "fs": "26",
    "why": ["1 too far across", "Counted each square as 10", "1 square short", "✓ 2 across, 40 up"], "notes": "B: each small square is 5, not 10."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: how many students are shown?", "10"],
             ["LO1", "Graph 1: what is the arm span of the student who is 170 cm tall?", "168 cm"],
             ["LO1", "Graph 1: how tall is the student with the shortest arm span?", "142 cm"],
             ["LO2", "Table 2: what is the largest score? What step per square would fit on 10 squares?", "88; 10"],
             ["LO2", "Plot the crosses from Table 2 on a scatter graph.", "6 crosses: (1, 25), (2, 40), (4, 50), (5, 65), (7, 70), (8, 88)"]],
  "silver": [["LO1", "Graph 1: how many students have an arm span of more than 160 cm?", "4"],
             ["LO1", "Graph 1: how many students are taller than 155 cm and have an arm span of less than 160 cm?", "2"],
             ["LO1", "Graph 1: what is the difference in arm span between the tallest and the shortest student?", "31 cm"],
             ["LO2", "Table 2: label both axes of your scatter graph. Which variable goes across?", "Hours of practice across, score up"],
             ["LO2", "Why can't 'favourite instrument' be added to Graph 1?", "It isn't a number (not quantitative)"]],
  "gold": [["LO1", "Graph 1: find the mean arm span of the three tallest students.", "(175 + 168 + 164) ÷ 3 = 169 cm"],
           ["LO1", "Graph 1: one student's arm span is less than their height by the most. Who is it? By how much?", "the 153 cm student: 3 cm"],
           ["LO2", "Table 2: on your graph, which student practised more than the student before them but scored the same or less?", "None: each score is higher"],
           ["LO2", "Heights from 151 cm to 189 cm go on an axis starting at 150 with 8 squares. What is the smallest step from 1, 2, 5 or 10 that fits?", "5 cm"],
           ["LO2", "Describe the pattern on your Table 2 graph in a sentence.", "Students who practised more tended to score more"]]},
 "exitA": [{"q": "Use the graph. The ringed cross is one student. What did they score?", "a": "70"},
           {"q": "On a scatter diagram, the score axis starts at 0 and each small square is 5 marks. Kai scored 65. How many squares up should his cross go?", "a": "13"}],
 "exitAGraph": REV(hl=[6]),
 "exitB": [{"q": "Use the graph. The ringed cross is one day. How many ice creams were sold?", "a": "55"},
           {"q": "On a scatter diagram, the mass axis starts at 0 and each small square is 2 kg. A dog has a mass of 18 kg. How many squares up should its cross go?", "a": "9"}],
 "exitBGraph": ICE(hl=[6]),
 "plenary": {"q": "What does one cross on a scatter graph show? Why can't every kind of data go on one?",
   "follow": "Next lesson: the patterns the crosses make, called correlation.",
   "graph": REV(),
   "notes": "One person or object, measured on two variables. Both variables must be numbers."},
}
save(Ld, "u10-l2")
