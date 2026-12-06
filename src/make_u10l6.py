# Builds u10-l6.json: Year 8 Unit 10 Lesson 6, Median and range from scatter graphs
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def med(v):
    v = sorted(v); n = len(v); return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2
AP = [(2, 40), (3, 50), (4, 45), (5, 60), (6, 70), (7, 65), (8, 80)]
A = sc(AP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2})
BP = [(12, 20), (14, 30), (16, 25), (18, 40), (20, 55), (22, 45), (26, 70)]
B = sc(BP, "Temperature (°C)", "Ice creams sold", 10, 28, 0, 80, 2, 10, minor={"y": 2})
CP = [(1, 30), (2, 10), (3, 50), (4, 20), (5, 40), (6, 60), (7, 15)]
C = sc(CP, "Practice (hours)", "Goals", 0, 8, 0, 70, 1, 10, minor={"y": 2})
EV1 = [(1, 20), (2, 35), (4, 30), (5, 45), (6, 40), (8, 55), (9, 50), (10, 65)]
EV2 = [(2, 75), (3, 60), (5, 70), (6, 50), (7, 55), (9, 35)]
E1 = sc(EV1, "Hours", "Score", 0, 10, 0, 70, 1, 10, minor={"y": 2}); E2 = sc(EV2, "Age (years)", "Value (£100s)", 0, 10, 0, 80, 1, 10, minor={"y": 2})
assert (med([p[0] for p in AP]), med([p[1] for p in AP])) == (5, 60) and (med([p[0] for p in BP]), med([p[1] for p in BP])) == (18, 40)
assert (med([p[0] for p in EV1]), med([p[1] for p in EV1])) == (5.5, 42.5) and (med([p[0] for p in EV2]), med([p[1] for p in EV2])) == (5.5, 57.5)
ACT1P = [(1, 10), (2, 15), (3, 15), (4, 25), (5, 20), (6, 30), (7, 35), (8, 30), (10, 45)]
ACT1 = sc(ACT1P, "Hours of practice", "Points", 0, 10, 0, 50, 1, 10, minor={"y": 2})
assert (med([p[0] for p in ACT1P]), med([p[1] for p in ACT1P])) == (5, 25)
ACT2P = [(2, 35), (3, 20), (4, 40), (5, 30), (6, 50), (7, 45), (9, 60), (10, 55)]
ACT2 = sc(ACT2P, "Hours of practice", "Points", 0, 10, 0, 70, 1, 10, minor={"y": 2})
SP = [(13, 4.4), (14, 4.0), (14.5, 4.1), (15, 3.6), (15.5, 3.8), (16, 3.2), (16.5, 3.4), (17, 2.9), (18, 2.6)]
SPORT = sc(SP, "100 m time (s)", "Long jump (m)", 12, 19, 2, 5, 1, 0.5, minor={"x": 2, "y": 5})
assert med([p[0] for p in SP]) == 15.5 and med([p[1] for p in SP]) == 3.6
EXA = sc([(1, 15), (2, 25), (3, 20), (5, 35), (6, 30), (7, 45), (9, 40)], "Hours", "Score", 0, 10, 0, 50, 1, 10, minor={"y": 2})
EXB = sc([(2, 40), (3, 30), (4, 35), (6, 20), (7, 25), (8, 10), (9, 15)], "Age (years)", "Value (£100s)", 0, 10, 0, 50, 1, 10, minor={"y": 2})

Ld = {
 "id": "U10-L6", "unit": "Year 8 · Bivariate data", "title": "Median and range from scatter graphs",
 "objectives": [
  {"n": "1", "short": "Two medians", "head": "Find the two medians",
   "text": "I can find the median of the x values and the median of the y values from a scatter graph.",
   "pos": "Understand bivariate data has two values (x and y) hence two medians; be able to find medians from a scatter chart", "cycle": "Part 1"},
  {"n": "2", "short": "Ranges", "head": "Ranges, and missing values",
   "text": "I can find the range of each variable from a scatter graph, and use a median or range to find a missing value.",
   "pos": "Be able to find ranges from a scatter chart; experience applying median and range to find data values", "cycle": "Part 2"}],
 "timing": TIMING("find the two medians from a scatter graph", "find ranges and missing values"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "The median", "remind": "Put the values in order; the median is the middle one (or halfway between the middle two).", "eg": "3, 5, 8, 9: (5 + 8) ÷ 2 = 6.5"},
  {"title": "The range", "remind": "Largest value − smallest value.", "eg": "3, 5, 8, 9: 9 − 3 = 6"},
  {"title": "Reading a cross", "remind": "Down to the x-axis for x, across to the y-axis for y.", "eg": "(4, 45)"}],
 "explore": {"title": "medians that move",
  "intro": "Tap the grid to add a cross, or tap a cross to remove it. The dashed lines show the median of the x values and the median of the y values. The brackets show the ranges.",
  "prompts": ["Add a cross on the far right. Which median moves?", "Make an even number of crosses. Where is each median now?", "Can you make the range of y bigger without moving either median?", "Is there always a cross at (median x, median y)?"]},
 "keywords": [KW["median"], KW["range"], KW["bivariate data"], KW["scatter graph"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L5 Using the line of best fit", "q": "A line of best fit passes through (0, 10) and (10, 50). Estimate y when x = 6.", "a": "34"},
  {"tag": "LAST WEEK · U10 L2 Representing bivariate data", "q": "A score axis starts at 0 with labels every 20 and 4 small squares between labels. A student scored 65. How many small squares up is their cross?", "a": "13"},
  {"tag": "LAST MONTH · U9 L2 Data collection", "q": "A tally chart shows red 11, blue 16 and green 8. How many people were asked?", "a": "35"},
  {"tag": "LAST YEAR · Y7 U11 L6 Areas of parallelograms", "q": "A parallelogram has a base of 8 cm and a perpendicular height of 5 cm. What is its area?", "a": "40 cm²"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Two medians", "title": "Find the two medians", "los": "Objective 1", "sectionAnim": "medlines",
   "concept": {"title": "Two variables, two medians",
    "points": ["Bivariate data has two variables, so it has two medians: one for the x values and one for the y values.",
               "Read the x value of every cross, put them in order and find the middle. Then do the same for the y values.",
               "The two medians don't have to come from the same cross."],
    "key": "Read, order, middle: once for x, once for y.",
    "graph": sc(AP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, vl=[{"x": 5, "t": "median x = 5"}], hz=[{"y": 60, "t": "median y = 60"}]),
    "notes": "7 crosses: the 4th value in order is the median."},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Median of the x values", "steps": [["Read the x value of every cross.", "2, 3, 4, 5, 6, 7, 8"], ["Put them in order (they already are, left to right).", "7 values"], ["Find the middle one.", "4th: 5"]]},
     "ido": {"q": "Find the median of the x values (hours revising).", "steps": ["read", "order", "5 hours"], "graph": A},
     "wedo": {"q": "Find the median of the x values (temperature).", "steps": ["read", "order", "18 °C"], "graph": B}},
    {"change": "the other variable.",
     "method": {"title": "Median of the y values", "steps": [["Read the y value of every cross.", "40, 50, 45, 60, 70, 65, 80"], ["Put them in order.", "40, 45, 50, 60, 65, 70, 80"], ["Find the middle one.", "60"]]},
     "ido": {"q": "Find the median of the y values (test score).", "steps": ["read", "order", "60"], "graph": A},
     "wedo": {"q": "Find the median of the y values (ice creams).", "steps": ["read", "order", "40"], "graph": B}},
    {"change": "an even number of crosses.",
     "method": {"title": "An even number of crosses", "steps": [["Read and order the values.", "1, 2, 4, 5, 6, 8, 9, 10"], ["Find the middle two.", "5 and 6"], ["Halfway between them.", "5.5"]]},
     "ido": {"q": "There are 8 crosses. Find the median of the x values and the median of the y values.", "steps": ["order", "middle two", "5.5 and 42.5"], "graph": E1},
     "wedo": {"q": "There are 6 crosses. Find the median of the x values and the median of the y values.", "steps": ["order", "middle two", "5.5 and 57.5"], "graph": E2}}],
   "cloze": {"text": "Bivariate data has two {medians}: one for the x values and one for the y values. Read the values, put them in {order}, and find the {middle}. With an even number of crosses, go {halfway} between the middle two.",
             "extra": ["mean", "largest", "line"]},
   "mcqs": [
    {"q": "How many medians does the data on a scatter graph have?", "opts": ["Two: one for x and one for y", "One: the middle cross", "None: you can only find the mean", "As many as there are crosses"], "ans": "A",
     "why": ["✓", "The middle cross isn't always the median for y", "Medians work for each variable", "Each variable has one median"], "notes": "B is the misconception in the peer review."},
    {"q": "Six crosses have x values 1, 3, 4, 6, 8 and 9. What is the median x?", "opts": ["5", "4", "6", "5.2"], "ans": "A",
     "why": ["✓ halfway between 4 and 6", "The 3rd value only", "The 4th value only", "That's the mean"], "notes": "Even number: halfway between the middle two."}],
   "miscons": [
    {"who": "Sam", "task": "Find the median of the y values.",
     "lines": ["there are 7 crosses", "the middle cross from the left is (4, 20)", "so the median of the y values is 20"], "wrong": 1,
     "why": "The crosses are in order from left to right by x, not by y. Sam needs to put the y values in order first.",
     "fix": ["there are 7 crosses", "the y values in order: 10, 15, 20, 30, 40, 50, 60", "so the median of the y values is 30"],
     "graph": C, "notes": "Ask: which cross is the highest? Is it on the right?"}],
   "activity": {"title": "Find the two medians", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. There are 9 crosses. Which position in order is the middle one?", "a": "5"},
       {"q": "Use the graph. What is the median of the x values?", "a": "5"},
       {"q": "Use the graph. What is the median of the y values?", "a": "25"}],
     "yellow": [
       {"q": "Crosses at (2, 8), (5, 3), (3, 9), (7, 6), (4, 4), (6, 7). Find the median of the x values and the median of the y values.", "a": "4.5 and 6.5"},
       {"q": "The crosses on a graph have median x = 6 and median y = 40. Ali says there must be a cross at (6, 40). Is he right?", "a": "No"},
       {"q": "Use the graph. How many crosses are to the right of the median x value?", "a": "4"}],
     "red": [
       {"q": "Eight crosses have x values 1, 2, 4, 5, 7, 8, 9 and one more. The median x is 5.5. What is the missing x value?", "a": "6"},
       {"q": "Seven crosses have y values 10, 20, 25, 30, 40, 45 and 50. A cross with y = 55 is added. What is the new median y?", "a": "35"},
       {"q": "Use the graph. What is the difference between the largest and the smallest x value?", "a": "9"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Five crosses have x values 3, 7, 5, 9 and 4. What is the median x?", "opts": ["5", "7", "5.6", "6"], "ans": "A", "fs": "26",
    "why": ["✓ 3, 4, 5, 7, 9", "The middle as listed, not in order", "That's the mean", "That's the range ÷ 1, or a guess"], "notes": "B: forgot to order."}},
  {"short": "Ranges", "title": "Ranges, and missing values", "los": "Objective 2", "sectionAnim": "ranges",
   "concept": {"title": "The spread of each variable",
    "points": ["Each variable has its own range: largest value − smallest value.",
               "On a scatter graph, the range of x is from the leftmost cross to the rightmost. The range of y is from the lowest cross to the highest.",
               "If you know a median or a range, you can work backwards to find a missing value."],
    "key": "Range = largest − smallest, for x and for y.",
    "graph": sc(AP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, vl=[{"x": 2, "t": "2"}, {"x": 8, "t": "8"}], hz=[{"y": 40, "t": "40"}, {"y": 80, "t": "80"}]),
    "notes": "x range 8 − 2 = 6 hours. y range 80 − 40 = 40 marks."},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "The two ranges", "steps": [["Leftmost and rightmost crosses: x range.", "8 − 2 = 6"], ["Lowest and highest crosses: y range.", "80 − 40 = 40"], ["Give each with its units.", "6 hours, 40 marks"]]},
     "ido": {"q": "Find the range of the x values and the range of the y values.", "steps": ["6 hours", "40 marks", "units"], "graph": A},
     "wedo": {"q": "Find the range of the x values and the range of the y values.", "steps": ["14 °C", "50 ice creams", "units"], "graph": B}},
    {"change": "the other end missing.",
     "method": {"title": "A missing value from the range", "steps": [["Which value is missing: largest or smallest?", "largest"], ["Largest = smallest + range.", "30 + 35"], ["Work it out.", "65"]]},
     "ido": {"q": "The highest score is missing. The lowest score is 30 and the range is 35. What is the highest score?", "steps": ["largest", "30 + 35", "65"]},
     "wedo": {"q": "The lowest score is missing. The highest score is 74 and the range is 28. What is the lowest score?", "steps": ["smallest", "74 − 28", "46"]}},
    {"change": "a different missing value.",
     "method": {"title": "A missing value from the median", "steps": [["Find the middle two positions.", "3rd and 4th of 6"], ["Their mean is the median.", "(5 + ?) ÷ 2 = 6"], ["Work back.", "? = 7"]]},
     "ido": {"q": "Six crosses have x values 2, 4, 5, ?, 9, 10 in order. The median x is 6. Find the missing value.", "steps": ["3rd and 4th", "(5 + ?) ÷ 2 = 6", "7"]},
     "wedo": {"q": "Six crosses have y values 20, 25, ?, 40, 45, 50 in order. The median y is 35. Find the missing value.", "steps": ["3rd and 4th", "(? + 40) ÷ 2 = 35", "30"]}}],
   "cloze": {"text": "Each variable has its own {range}: the largest value minus the {smallest}. On a scatter graph, the y range goes from the lowest cross to the {highest}. If you know the range, you can work {backwards} to a missing value.",
             "extra": ["median", "first", "line"]},
   "mcqs": [
    {"q": "Crosses at (2, 30), (8, 10) and (5, 50). What is the range of the x values?", "opts": ["6", "40", "8", "50"], "ans": "A",
     "why": ["✓ 8 − 2", "That's the y range", "That's the largest x", "That's the largest y"], "notes": "B: used the wrong variable."},
    {"q": "The smallest y value is 18 and the range of y is 30. What is the largest y value?", "opts": ["48", "12", "30", "33"], "ans": "A",
     "why": ["✓ 18 + 30", "Subtracted", "That's the range", "Halfway, not the end"], "notes": "Largest = smallest + range."}],
   "miscons": [
    {"who": "Leo", "task": "Find the range of the y values.",
     "lines": ["the first cross from the left is (1, 30)", "the last cross is (7, 15)", "so the range of y is 30 − 15 = 15"], "wrong": 0,
     "why": "Leo used the first and last crosses from the left: that's ordering by x. For the y range he needs the lowest and the highest crosses.",
     "fix": ["the highest cross is at y = 60", "the lowest cross is at y = 10", "so the range of y is 60 − 10 = 50"],
     "graph": C, "notes": "The same mistake as Sam's median: left to right is the x order."}],
   "activity": {"title": "Ranges, and missing values", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. What is the largest x value, and the smallest?", "a": "10 and 2"},
       {"q": "Use the graph. So what is the range of the x values?", "a": "8"},
       {"q": "Use the graph. What is the range of the y values?", "a": "40"}],
     "yellow": [
       {"q": "The highest y value is missing. The lowest is 30 and the range of y is 45. What is the highest y value?", "a": "75"},
       {"q": "The lowest x value is missing. The highest is 23 and the range of x is 16. What is the lowest x value?", "a": "7"},
       {"q": "Six crosses have x values 3, 4, 6, ?, 11, 12 in order. The median x is 7. Find the missing value.", "a": "8"}],
     "red": [
       {"q": "Graph A's y values have a range of 40. Graph B's have a range of 15. Which graph's y values are more spread out?", "a": "A"},
       {"q": "Seven crosses: the median y is 30 and the range of y is 40. The smallest y value is 15. What is the largest y value?", "a": "55"},
       {"q": "Sunglasses sales and ice cream sales show positive correlation. Does one cause the other?", "a": "No: sunny weather affects both"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "Sports day",
    "context": "The graph shows nine students' 100 m times and long jumps.",
    "question": "(a) What is the median 100 m time? (b) What is the range of the long jumps? (c) A tenth student ran 19 s. What is the new median 100 m time?",
    "think": ["Read the nine times and put them in order.", "Highest jump − lowest jump.", "Now there are ten times: halfway between the middle two."],
    "graph": SPORT,
    "answer": ["(a) 15.5 s (the 5th of 9).", "(b) 4.4 − 2.6 = 1.8 m.", "(c) (15.5 + 16) ÷ 2 = 15.75 s."],
    "notes": "Read the small squares carefully: 0.5 s across, 0.1 m up."},
   "hinge": {"q": "Crosses have y values 12, 30, 18, 25 and 40. What is the range of the y values?", "opts": ["28", "40", "25", "12"], "ans": "A", "fs": "26",
    "why": ["✓ 40 − 12", "That's the largest", "That's the median", "That's the smallest"], "notes": "C: mixed up range and median."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: list the x values in order.", "1, 2, 3, 4, 6, 7, 8, 9"],
             ["LO1", "Graph 1: what is the median of the x values?", "5"],
             ["LO2", "Graph 1: what is the range of the x values?", "8"],
             ["LO1", "Graph 1: list the y values in order.", "10, 20, 25, 30, 35, 40, 50, 55"],
             ["LO2", "Graph 1: what is the range of the y values?", "45"]],
  "silver": [["LO1", "Graph 1: what is the median of the y values?", "32.5"],
             ["LO1", "Graph 1: is there a cross at (median x, median y)?", "No"],
             ["LO2", "The lowest y is missing. The highest is 62 and the range is 37. Find the lowest.", "25"],
             ["LO1", "Five crosses have y values 14, 9, 21, 17, 12. Find the median y.", "14"],
             ["LO2", "Graph 1: a cross at (12, 60) is added. What are the new ranges?", "x: 11; y: 50"]],
  "gold": [["LO1", "Graph 1: a cross at (12, 60) is added. What are the new medians?", "x: 6; y: 35"],
           ["LO2", "Seven crosses: x values 2, 3, 5, ?, 8, 9, ? in order. The median x is 6 and the range of x is 9. Find both missing values.", "6 and 11"],
           ["LO1", "Explain why the median y isn't always the y value of the middle cross.", "The crosses are in x order, not y order"],
           ["LO2", "Two graphs have the same median y but different ranges. What does that tell you?", "Same middle, different spread"],
           ["LO1", "Make up 5 crosses where median x = 4 and median y = 10, with no cross at (4, 10).", "e.g. (1, 20), (2, 5), (4, 15), (6, 10)… check both medians"]]},
 "exitA": [{"q": "Use the graph. What is the median of the y values?", "a": "30"},
           {"q": "Use the graph. What is the range of the x values?", "a": "8"}],
 "exitAGraph": EXA,
 "exitB": [{"q": "Use the graph. What is the median of the y values?", "a": "25"},
           {"q": "Use the graph. What is the range of the x values?", "a": "7"}],
 "exitBGraph": EXB,
 "plenary": {"q": "Why does a scatter graph have two medians and two ranges?",
   "follow": "Next lesson: does one variable cause the other? Correlation and causation.",
   "graph": sc(AP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, vl=[{"x": 5, "t": "median x"}], hz=[{"y": 60, "t": "median y"}]),
   "notes": "Two variables: each has its own middle and its own spread."},
}
save(Ld, "u10-l6")
