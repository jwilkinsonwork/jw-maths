# Builds u9-l4.json: Year 8 Unit 9 Lesson 4, Comparing representations
import sys; sys.path.insert(0, "/home/claude/web/u9lib")
from common import *
from kw import KW

SP = ["Football", "Netball", "Swimming", "Tennis"]
P0 = pie(SP, [12, 6, 3, 3], show="frac")
PA = pie(["Football", "Netball", "Swimming"], [20, 10, 10], show="frac")
PB = pie(["Tea", "Coffee", "Juice"], [20, 30, 10], show="frac")
PC = pie(SP, [20, 10, 5, 5], show="frac")
PD = pie(["Car", "Walk", "Bus"], [7, 14, 14], show="frac")
PP1 = pies(["Football", "Netball", "Swimming"], [{"title": "Class A (20)", "vals": [10, 5, 5]}, {"title": "Class B (60)", "vals": [15, 30, 15]}], show="frac")
PP2 = pies(["Football", "Netball", "Swimming"], [{"title": "School A (30)", "vals": [10, 10, 10]}, {"title": "School B (80)", "vals": [20, 40, 20]}], show="frac")
TR = ["Walk", "Bus", "Car", "Bike"]
B0 = bc(SP, [12, 6, 3, 3], xt="Sport", ystep=2, colors=[None] * 4)
B1 = bc(TR[:3], [10, 5, 5], xt="Travel", ystep=1)
B2 = bc(TR, [12, 9, 6, 3], xt="Travel", ystep=2)
P3 = pie(TR, [14, 6, 2, 2], show="frac")
B3 = bc(TR, [14, 6, 2, 2], xt="Travel", ystep=2, colors=[None] * 4)
P4 = pie(TR[:3], [20, 10, 10], show="frac")
P5 = pie(TR[:3], [10, 15, 5], show="frac")
PY = pies(["Football", "Swimming", "Tennis"], [{"title": "Year 7 (120)", "vals": [30, 60, 30]}, {"title": "Year 8 (80)", "vals": [30, 30, 20]}], show="frac")

Ld = {
 "id": "U9-L4", "unit": "Year 8 · Univariate data", "title": "Comparing representations",
 "objectives": [
  {"n": "1", "short": "Pie charts", "head": "Compare proportions in pie charts",
   "text": "I can find how many people a sector of a pie chart stands for, and compare two pie charts with different totals.",
   "pos": "Be able to interpret pie charts showing simple proportions; be able to compare pie charts with different totals; no angle calculations", "cycle": "Part 1"},
  {"n": "2", "short": "Pie or bar?", "head": "Pie chart or bar chart?",
   "text": "I can turn a bar chart into proportions for a pie chart and back, and choose the chart that best answers a question.",
   "pos": "Be able to compare pie charts and bar charts; understand what each shows best; convert between frequencies and proportions", "cycle": "Part 2"}],
 "timing": TIMING("compare proportions in pie charts", "choose between a pie chart and a bar chart"), "pace": PACE,
 "resources": "Exit ticket B slips. Mini whiteboards for the pie or bar votes.",
 "prereq": [
  {"title": "Fractions of amounts", "remind": "Divide by the bottom, times by the top.", "eg": "3/4 of 40 = 40 ÷ 4 × 3 = 30"},
  {"title": "Percentages", "remind": "Part out of total, then × 100.", "eg": "12 out of 30 = 2/5 = 40%"},
  {"title": "Reading bar charts", "remind": "Read the scale first.", "eg": "a bar halfway between 6 and 8 is 7"}],
 "explore": {"title": "pie or bar",
  "intro": "Change the frequencies. The pie chart and the bar chart redraw together. Then press Double them all and watch what changes.",
  "prompts": ["Which chart lets you read exactly how many chose Walk?",
              "Make Walk exactly half the pie. What do the bars look like?",
              "Press Double them all. What changes in the bar chart? In the pie chart?",
              "When would you rather have a pie chart?"]},
 "keywords": [KW["pie chart"], KW["sector"], KW["proportion"], KW["bar chart"]],
 "doNow": [
  {"tag": "YESTERDAY · U9 L3 Representing data", "q": "The bars of a bar chart are 5, 9, 7 and 4. How many values are there altogether?", "a": "25"},
  {"tag": "LAST WEEK · U8 L12 Percentage change with speed, distance and time", "q": "What do you multiply by to decrease an amount by 25%?", "a": "0.75"},
  {"tag": "LAST MONTH · U7 L8 Displacement-time graphs (2)", "q": "An object moves 30 m away from home in 6 seconds. What is its speed in m/s?", "a": "5"},
  {"tag": "LAST YEAR · Y7 U9 L8 Further constructions", "q": "A perpendicular bisector cuts a 14 cm line segment in half. How long is each half?", "a": "7 cm"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Pie charts", "title": "Compare proportions in pie charts", "los": "Objective 1", "sectionAnim": "pies",
   "concept": {"title": "A sector is a fraction of the whole",
    "points": ["A pie chart shows proportions. Each sector is a fraction of the whole circle.",
               "To find how many people a sector stands for, find that fraction of the total.",
               "Two pie charts can have different totals: a bigger sector does not always mean more people."],
    "key": "Fraction of the total: how many.",
    "graph": P0,
    "notes": "Ask: 24 people were asked. How many chose netball?"},
   "pairs": [
    {"change": "a third of 60.",
     "method": {"title": "How many in a sector", "steps": [["What fraction is the sector?", "1/4"], ["Divide the total by the bottom.", "40 ÷ 4"], ["How many people.", "10"]]},
     "ido": {"q": "40 people were asked. How many chose netball?", "steps": ["1/4", "40 ÷ 4", "10"], "graph": PA},
     "wedo": {"q": "60 people were asked. How many chose tea?", "steps": ["1/3", "60 ÷ 3", "20"], "graph": PB}},
    {"change": "1/5 stands for 7.",
     "method": {"title": "Find the total", "steps": [["What fraction stands for how many?", "1/8 is 5 people"], ["The whole is 8 eighths.", "5 × 8"], ["Total.", "40"]]},
     "ido": {"q": "The tennis sector stands for 5 people. How many people were asked altogether?", "steps": ["1/8 is 5", "5 × 8", "40"], "graph": PC},
     "wedo": {"q": "The car sector stands for 7 people. How many people were asked altogether?", "steps": ["1/5 is 7", "7 × 5", "35"], "graph": PD}},
    {"change": "schools of 30 and 80.",
     "method": {"title": "Compare two pie charts", "steps": [["Find how many in the first.", "1/2 of 20 = 10"], ["Find how many in the second.", "1/4 of 60 = 15"], ["Compare the numbers, not the sectors.", "Class B"]]},
     "ido": {"q": "Which class had more students choose football?", "steps": ["1/2 of 20 = 10", "1/4 of 60 = 15", "Class B"], "graph": PP1},
     "wedo": {"q": "Which school had more students choose football?", "steps": ["1/3 of 30 = 10", "1/4 of 80 = 20", "School B"], "graph": PP2}}],
   "cloze": {"text": "A pie chart shows {proportions} of a whole. Each {sector} is a fraction of the total. To find how many people a sector stands for, find that {fraction} of the total. A bigger sector only means more people if the {totals} are the same.",
             "extra": ["frequencies", "bars", "angle"]},
   "mcqs": [
    {"q": "A pie chart shows 24 people. One sector is a quarter of the pie. How many people does it stand for?", "opts": ["6", "4", "24", "25"], "ans": "A",
     "why": ["✓ 24 ÷ 4", "Took the 4 from a quarter", "That's the total", "Treated a quarter as 25"], "notes": "D: confusing 25% with 25 people."},
    {"q": "Pie X: red is 1/2 of 10 people. Pie Y: red is 1/4 of 40 people. Which pie shows more people choosing red?", "opts": ["Y", "X", "The same", "You can't tell"], "ans": "A",
     "why": ["✓ 10 is more than 5", "Bigger sector, fewer people", "5 and 10 are different", "The totals are given"], "notes": "B: comparing sector sizes."}],
   "miscons": [
    {"who": "Leo", "task": "Class A (20 students): football is 1/2. Class B (60 students): football is 1/4. Which class has more students who chose football?",
     "lines": ["Class A: football is 1/2 of the pie", "Class B: football is 1/4 of the pie", "so more students in Class A chose football"], "wrong": 2,
     "why": "Leo compared the sectors, not the numbers. The classes have different totals: 1/2 of 20 is 10, but 1/4 of 60 is 15.",
     "fix": ["Class A: 1/2 of 20 = 10", "Class B: 1/4 of 60 = 15", "so more students in Class B chose football"],
     "notes": "Ask: could a small slice of a big pie be more than a big slice of a small pie?"}],
   "activity": {"title": "Compare proportions in pie charts", "mins": 7,
    "tiers": {"green": [
       {"q": "A pie chart shows 20 people. Half chose pizza. How many chose pizza?", "a": "10"},
       {"q": "A pie chart is split into 4 equal sectors. What percentage of the whole is one sector?", "a": "25%"},
       {"q": "Look at the pie chart. 40 people were asked. How many chose netball?", "a": "10"}],
     "yellow": [
       {"q": "The tennis sector is 1/8 of a pie chart and stands for 5 people. How many people were asked altogether?", "a": "40"},
       {"q": "A pie chart shows 60 people. Football is 1/3 and netball is 1/4. How many more chose football than netball?", "a": "5"},
       {"q": "A pie chart shows 30 people. Swimming is 40%. How many chose swimming?", "a": "12"}],
     "red": [
       {"q": "Pie A shows 24 people and red is 1/2. Pie B shows 60 people and red is 1/4. How many more chose red in B than in A?", "a": "3"},
       {"q": "A pie chart shows 36 people. Cats are 1/3, dogs are 1/4 and the rest are fish. How many chose fish?", "a": "15"},
       {"q": "The blue sector of a pie chart is 3/8 and stands for 15 people. How many people does a 1/4 sector stand for?", "a": "10"}]},
    "graph": {"tier": "green", **PA}},
   "hinge": {"q": "A pie chart shows 50 people. A sector is 1/5 of the pie. How many people?", "opts": ["10", "5", "20", "250"], "ans": "A", "fs": "28",
    "why": ["✓ 50 ÷ 5", "Took the 5 from 1/5", "Treated 1/5 as 20%", "Multiplied"], "notes": "D: multiplying instead of dividing."}},
  {"short": "Pie or bar?", "title": "Pie chart or bar chart?", "los": "Objective 2", "sectionAnim": "versus",
   "concept": {"title": "Each chart has a job",
    "points": ["A bar chart shows how many: you can read exact frequencies and compare groups.",
               "A pie chart shows proportions: what share of the whole each group is, like half or a quarter.",
               "A bar's share of the pie is its frequency out of the total."],
    "key": "Bar: how many. Pie: what share.",
    "graph": B0,
    "notes": "This is the same survey as the first pie chart. Ask: what fraction is the football bar?"},
   "pairs": [
    {"change": "four bars and a total of 30.",
     "method": {"title": "Bar to pie", "steps": [["Add the bars for the total.", "10 + 5 + 5 = 20"], ["Write the bar out of the total.", "10 out of 20"], ["As a percentage.", "50%"]]},
     "ido": {"q": "What percentage of a pie chart would Walk take?", "steps": ["20", "10 out of 20", "50%"], "graph": B1},
     "wedo": {"q": "What percentage of a pie chart would Walk take?", "steps": ["30", "12 out of 30", "40%"], "graph": B2}},
    {"change": "an exact number.",
     "method": {"title": "Choose the chart", "steps": [["Is the question about a share of the whole?", "pie chart"], ["Is it about exactly how many?", "bar chart"], ["Choose.", "the chart that shows it"]]},
     "ido": {"q": "A head teacher wants to show that more than half of students walk to school. Which chart shows this more clearly: a pie chart or a bar chart?", "steps": ["a share of the whole", "more than half", "pie chart"], "graph": P3},
     "wedo": {"q": "A bus company wants to know exactly how many students take the bus. Which chart shows this more clearly?", "steps": ["how many", "an exact number", "bar chart"], "graph": B3}},
    {"change": "30 people in thirds and sixths.",
     "method": {"title": "Pie to bar", "steps": [["Find the first fraction of the total.", "1/2 of 40 = 20"], ["Do the same for every sector.", "10 and 10"], ["Check: the bars add to the total.", "40 ✓"]]},
     "ido": {"q": "40 people were asked. How tall should each bar be?", "steps": ["20", "10 and 10", "40 ✓"], "graph": P4},
     "wedo": {"q": "30 people were asked. How tall should each bar be?", "steps": ["10", "15 and 5", "30 ✓"], "graph": P5}}],
   "cloze": {"text": "A {bar} chart shows the frequency of each group, so you can read exact numbers. A {pie} chart shows each group as a {proportion} of the whole. To find a bar's share of the pie, write its frequency out of the {total}.",
             "extra": ["tally", "angle", "mode"]},
   "mcqs": [
    {"q": "Which chart is best for showing what fraction of a class walks to school?", "opts": ["Pie chart", "Tally chart", "Bar chart", "A list of names"], "ans": "A",
     "why": ["✓ a share of the whole", "Shows counts", "Shows how many", "Hard to see a share"], "notes": "C: a bar chart works, but the share is harder to see."},
    {"q": "The bars are 6, 3 and 3. What fraction of a pie chart is the first group?", "opts": ["1/2", "1/3", "6", "1/6"], "ans": "A",
     "why": ["✓ 6 out of 12", "One of three groups", "That's the frequency", "6 as the bottom"], "notes": "B: thinking each group is an equal share."}],
   "miscons": [
    {"who": "Mia", "task": "A pie chart has no total written on it. The swimming sector is a quarter of the pie. How many people chose swimming?",
     "lines": ["the swimming sector is a quarter of the pie", "a quarter is 25%", "so 25 people chose swimming"], "wrong": 2,
     "why": "25% is a proportion, not a number of people. Without the total, a pie chart can't tell you how many.",
     "fix": ["the swimming sector is a quarter of the pie", "a quarter is 25%", "so 25% chose swimming: we need the total to find how many"],
     "notes": "Ask: what if 8 people were asked? What if 800?"}],
   "activity": {"title": "Pie chart or bar chart?", "mins": 7,
    "tiers": {"green": [
       {"q": "The bars are 5, 10 and 5. What percentage of a pie chart would the 10 take?", "a": "50%"},
       {"q": "You want to show exactly how many people chose each sport. Which is better: a bar chart or a pie chart?", "a": "Bar chart"},
       {"q": "Look at the bar chart. What percentage of a pie chart would Walk take?", "a": "40%"}],
     "yellow": [
       {"q": "A pie chart shows 40 people: 1/2 walk, 1/4 take the bus and the rest come by car. How tall should the car bar be?", "a": "10"},
       {"q": "The bars are 12, 6, 9 and 3. What percentage of a pie chart would the 9 take?", "a": "30%"},
       {"q": "Pie chart A: 1/4 of 80 people chose rugby. Bar chart B: the rugby bar is 15. Which shows more people choosing rugby? By how many?", "a": "A; 5"}],
     "red": [
       {"q": "A bar chart has bars 8, x and 12. On a pie chart, the 8 would be 1/4 of the pie. Find x.", "a": "12"},
       {"q": "In a pie chart, red is 1/3 and blue is 1/6. The red bar on the matching bar chart is 14. How tall is the blue bar?", "a": "7"},
       {"q": "Class A has 30 students and 40% walk. Class B has 25 students and 3/5 walk. How many more walkers are in Class B than Class A?", "a": "3"}]},
    "graph": {"tier": "green", **B2}},
   "problem": {"title": "The sports survey",
    "context": "Year 7 (120 students) and Year 8 (80 students) were asked their favourite sport. The pie charts show the results.",
    "question": "(a) How many Year 7 students chose football? (b) How many Year 8 students chose football? (c) Ben says: 'A bigger fraction of Year 8 chose football, so more Year 8 students chose football.' Is Ben right?",
    "think": ["Find 1/4 of 120.", "Find 3/8 of 80.", "Compare the numbers, not the sectors."],
    "graph": PY,
    "answer": ["(a) 1/4 of 120 = 30", "(b) 3/8 of 80 = 30", "(c) No: the same number (30) chose football in each year. The fractions differ because the totals differ."],
    "notes": "Ask: which chart would show straight away that the numbers are equal?"},
   "hinge": {"q": "The bars are 9, 6 and 15. What percentage of a pie chart would the 15 take?", "opts": ["50%", "15%", "33%", "60%"], "ans": "A", "fs": "28",
    "why": ["✓ 15 out of 30", "That's the frequency", "Thought each group was a third", "15 out of 25"], "notes": "C: equal shares."}}],
 "tiered": {
  "bronze": [["LO1", "Chart 1: what fraction of Class A walk?", "1/2"],
             ["LO1", "Chart 1: how many in Class A take the bus?", "10"],
             ["LO2", "Chart 2: how many in Class B walk?", "12"],
             ["LO1", "Chart 1: how many in Class A cycle?", "5"],
             ["LO2", "Which chart makes it easier to read exactly how many cycle?", "Chart 2, the bar chart"]],
  "silver": [["LO2", "Chart 2: what fraction of Class B walk?", "2/5"],
             ["LO1", "Which class has more walkers? By how many?", "Class A, by 8"],
             ["LO2", "Chart 2: what percentage of Class B come by car?", "20%"],
             ["LO1", "Chart 1: how many more in Class A walk than take the bus?", "10"],
             ["LO2", "Draw Chart 1 as a bar chart. What are the bar heights?", "20, 10, 5, 5"]],
  "gold": [["LO2", "Chart 2: what percentage of Class B take the bus?", "30%"],
           ["LO1", "Which class has the bigger proportion coming by car?", "Class B: 1/5 is more than 1/8"],
           ["LO1", "Both classes together: how many of the 70 students walk?", "32"],
           ["LO2", "Give one thing a pie chart shows better than a bar chart.", "The share of the whole, e.g. that half of Class A walk"],
           ["LO2", "Class B's pie chart would have a bigger car sector than Class A's. Do more Class B students come by car?", "Yes: 6 against 5, but only just"]]},
 "exitA": [{"q": "A pie chart shows 40 people. A quarter chose tennis. How many chose tennis?", "a": "10"},
           {"q": "The bars are 6, 9 and 15. What percentage of a pie chart would the 15 take?", "a": "50%"}],
 "exitB": [{"q": "A pie chart shows 60 people. A third chose swimming. How many chose swimming?", "a": "20"},
           {"q": "The bars are 4, 12 and 4. What percentage of a pie chart would the 12 take?", "a": "60%"}],
 "plenary": {"q": "When would you choose a pie chart, and when a bar chart?",
   "follow": "Next lesson: the mean, and sharing out equally.",
   "graph": PY,
   "notes": "Pie: share of the whole. Bar: how many. Different totals: compare numbers, not sectors."},
}
save(Ld, "u9-l4")
