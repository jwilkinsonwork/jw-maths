# Builds u10-l7.json: Year 8 Unit 10 Lesson 7, Correlation and causation
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def above(P, x1, y1, x2, y2):
    m = (y2 - y1) / (x2 - x1); r = [y - (y1 + m * (x - x1)) for x, y in P]
    return sum(v > 0 for v in r), sum(v < 0 for v in r)

TP = [(12, 50), (14, 70), (16, 60), (18, 90), (20, 100), (22, 95), (24, 130), (26, 120), (28, 150)]
A = sc(TP, "Temperature (°C)", "Ice creams sold", 10, 30, 0, 160, 2, 20, minor={"y": 2})
AL = sc(TP, "Temperature (°C)", "Ice creams sold", 10, 30, 0, 160, 2, 20, minor={"y": 2}, lobf={"x1": 10, "y1": 40, "x2": 30, "y2": 160})
assert above(TP, 10, 40, 30, 160) == (4, 4)
CRP = [(1, 8200), (2, 7800), (3, 6000), (4, 6200), (5, 4800), (6, 4500), (7, 3000), (8, 2900), (9, 1600)]
CARS = sc(CRP, "Age of car (years)", "Value (£)", 0, 10, 0, 10000, 1, 1000, minor={"y": 2}, lobf={"x1": 0, "y1": 9000, "x2": 10, "y2": 1000})
assert above(CRP, 0, 9000, 10, 1000) == (4, 4)
BP = [(50, 4), (60, 8), (70, 6), (90, 12), (95, 10), (100, 14), (120, 18), (130, 20), (150, 24)]
B = sc(BP, "Ice creams sold", "Sunburn cases", 40, 160, 0, 30, 20, 5, minor={"x": 2, "y": 5})
HP = [(112, 5), (118, 6.5), (120, 6), (126, 7), (130, 8.5), (134, 7.5), (138, 9.5), (142, 9.5), (148, 11)]
# activity graphs
ACT1P = [(1, 3), (2, 7), (3, 6), (4, 9), (5, 12), (6, 15), (7, 16), (8, 15), (9, 21)]
ACT1 = sc(ACT1P, "Hours of sunshine", "Beach visitors (100s)", 0, 10, 0, 25, 1, 5, minor={"y": 5}, lobf={"x1": 0, "y1": 2, "x2": 10, "y2": 22})
assert sum(ACT1P[i][1] < ACT1P[i - 1][1] for i in range(1, 9)) == 2 and above(ACT1P, 0, 2, 10, 22) == (3, 4)
ACT2 = sc(HP, "Height (cm)", "Reading age (years)", 110, 150, 0, 12, 5, 1, minor={"y": 2}, lobf={"x1": 110, "y1": 5, "x2": 150, "y2": 11})
assert above(HP, 110, 5, 150, 11) == (4, 5) and max(p[1] for p in HP) == 11 and sum(1 for x, y in HP if x > 130 and y < 9) == 1
CAFE = sc([(20, 32), (35, 36), (50, 48), (60, 50), (75, 58), (90, 62), (100, 72), (115, 76)], "Ice creams sold", "Cold drinks sold", 0, 140, 0, 100, 20, 10, minor={"y": 2},
          lobf={"x1": 20, "y1": 30, "x2": 100, "y2": 70})
EXA = sc([(1, 22), (2, 32), (3, 33), (4, 42), (5, 43), (6, 52), (7, 54), (8, 62), (9, 63)], "Hours of practice", "Score", 0, 10, 0, 80, 1, 10, minor={"y": 2}, lobf={"x1": 0, "y1": 20, "x2": 10, "y2": 70})
EXB = sc([(1, 22), (2, 25), (3, 35), (4, 37), (5, 46), (6, 50), (7, 55), (8, 65), (9, 70)], "Hours of practice", "Score", 0, 10, 0, 80, 1, 10, minor={"y": 2}, lobf={"x1": 0, "y1": 15, "x2": 10, "y2": 75})

Ld = {
 "id": "U10-L7", "unit": "Year 8 · Bivariate data", "title": "Correlation and causation",
 "objectives": [
  {"n": "1", "short": "Correlation", "head": "Describe correlation",
   "text": "I can describe a correlation in context, and use the line of best fit to say how one variable changes as the other changes.",
   "pos": "Understand that a line of best fit represents correlation; understand for correlated variables, as one changes so does the other", "cycle": "Part 1"},
  {"n": "2", "short": "Causation", "head": "Correlation or causation?",
   "text": "I can explain why correlation does not always mean one variable causes the other, and find a third variable that affects both.",
   "pos": "Understand correlation does not imply causation; for a causal relationship, a change in one variable causes the change in the other; reason about correlated and causal relationships", "cycle": "Part 2"}],
 "timing": TIMING("describe correlation and use the line of best fit", "decide between correlation and causation"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Types of correlation", "remind": "Uphill: positive. Downhill: negative. No pattern: none.", "eg": "older cars are worth less: negative"},
  {"title": "The line of best fit", "remind": "A straight line that follows the trend of the crosses.", "eg": "about as many crosses above as below"},
  {"title": "Change per 1", "remind": "Change in y ÷ change in x.", "eg": "(0, 10) to (5, 30): 20 ÷ 5 = 4"}],
 "explore": {"title": "the hidden third variable",
  "intro": "Each cross is one summer's day. Ice cream sales and sunburn cases are strongly correlated. Move the slider to pick out only the days at about the same temperature.",
  "prompts": ["Do ice cream sales and sunburn go up together?", "Pick out only the days at about 20 °C. Is there still a pattern?", "What is really making both go up?", "Would banning ice cream stop sunburn?"]},
 "keywords": [KW["correlation"], KW["causation"], KW["line of best fit"], KW["variable"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L6 Median and range from scatter graphs", "q": "Seven crosses have x values 4, 9, 2, 7, 5, 11 and 3. What is the median of the x values?", "a": "5"},
  {"tag": "LAST WEEK · U10 L3 Correlation", "q": "As the age of a car goes up, its value goes down. What type of correlation is this?", "a": "Negative"},
  {"tag": "LAST MONTH · U9 L3 Representing data", "q": "A grouped bar chart shows Year 7: 14 boys and 17 girls; Year 8: 12 boys and 19 girls. How many more girls than boys are there altogether?", "a": "10"},
  {"tag": "LAST YEAR · Y7 U11 L7 Area of triangles", "q": "A triangle has a base of 10 cm and a perpendicular height of 7 cm. What is its area?", "a": "35 cm²"}],
 "work": {"dn1": True, "dn3": True},
 "cycles": [
  {"short": "Correlation", "title": "Describe correlation", "los": "Objective 1", "sectionAnim": "corrline",
   "concept": {"title": "As one changes, so does the other",
    "points": ["Two variables are correlated when, as one changes, the other tends to change too.",
               "The line of best fit shows the correlation: uphill is positive, downhill is negative. Its slope tells you how much y changes for each 1 that x goes up.",
               "Correlation is a trend. Not every pair of crosses has to follow it."],
    "key": "Describe it in context: as x goes up, y tends to go up (or down).",
    "graph": AL,
    "notes": "The line goes from (10, 40) to (30, 160): 120 more ice creams over 20 °C, so about 6 more for each extra °C."},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Describe a correlation in context", "steps": [["Uphill or downhill?", "uphill"], ["Name the type.", "positive"], ["Say it in words, using both variables.", "on hotter days, more ice creams are sold"]]},
     "ido": {"q": "Describe the correlation between temperature and ice cream sales.", "steps": ["uphill", "positive", "hotter days: more ice creams"], "graph": A},
     "wedo": {"q": "Describe the correlation between the age of a car and its value.", "steps": ["downhill", "negative", "older cars: worth less"], "graph": CARS}},
    {"change": "a downhill line.",
     "method": {"title": "Change in y for each 1 in x", "steps": [["Take two points on the line.", "(10, 40) and (30, 160)"], ["Find the change in x and the change in y.", "20 and 120"], ["Divide: change in y ÷ change in x.", "120 ÷ 20 = 6"]]},
     "ido": {"q": "The line goes through (10, 40) and (30, 160). How many more ice creams are sold for each extra °C?", "steps": ["(10, 40), (30, 160)", "20 and 120", "6"], "graph": AL},
     "wedo": {"q": "The line goes through (0, 9000) and (10, 1000). By how much does the value fall each year?", "steps": ["(0, 9000), (10, 1000)", "10 and 8000", "£800"], "graph": CARS}},
    {"change": "no graph at all.",
     "method": {"title": "Predict a correlation", "steps": [["Imagine x going up.", "taller people"], ["What tends to happen to y?", "longer arm spans"], ["Name the type.", "positive"]]},
     "ido": {"q": "Predict the correlation between people's heights and their arm spans.", "steps": ["taller", "longer arms", "positive"]},
     "wedo": {"q": "Predict the correlation between hours spent on a phone each evening and hours of sleep.", "steps": ["more phone time", "less sleep", "negative"]}}],
   "cloze": {"text": "Two variables are {correlated} when, as one changes, the other tends to change too. The line of best fit shows the direction: uphill is {positive} and downhill is {negative}. Correlation is a {trend}, so not every pair of crosses follows it.",
             "extra": ["causes", "median", "steep"]},
   "mcqs": [
    {"q": "As the temperature goes up, fewer hot drinks are sold. What type of correlation is this?", "opts": ["Negative", "Positive", "None", "Causation"], "ans": "A",
     "why": ["✓ one up, the other down", "Both would go up", "There is a pattern", "Causation isn't a type of correlation"], "notes": "D: a common mix-up of the two words."},
    {"q": "A line of best fit goes through (0, 20) and (5, 45). As x goes up by 1, what happens to y?", "opts": ["It goes up by 5", "It goes up by 9", "It goes up by 25", "It goes down by 5"], "ans": "A",
     "why": ["✓ 25 ÷ 5", "45 ÷ 5", "Forgot to divide", "The line goes uphill"], "notes": "B: divided the end value, not the change."}],
   "miscons": [
    {"who": "Sam", "task": "Is there correlation between temperature and ice cream sales?",
     "lines": ["on the 14 °C day, 70 ice creams were sold", "on the 16 °C day, only 60 were sold", "so there is no correlation"], "wrong": 2,
     "why": "Correlation is a trend across all the crosses. One pair going the other way doesn't stop it. Most crosses go uphill, so it's positive correlation.",
     "fix": ["on the 14 °C day, 70 ice creams were sold", "on the 16 °C day, only 60 were sold", "but overall the crosses go uphill: positive correlation"],
     "graph": A, "notes": "Ask: how many pairs go against the trend? How many follow it?"}],
   "activity": {"title": "Describe correlation", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. Do the crosses go uphill or downhill?", "a": "Uphill"},
       {"q": "Use the graph. What type of correlation does it show?", "a": "Positive"},
       {"q": "Use the graph. The line goes through (0, 2) and (10, 22). How many hundred more visitors are there for each extra hour of sunshine?", "a": "2"}],
     "yellow": [
       {"q": "A line of best fit goes through (0, 50) and (8, 10). As x goes up by 1, by how much does y go down?", "a": "5"},
       {"q": "What type of correlation would you expect between people's heights and their shoe sizes?", "a": "Positive"},
       {"q": "Use the graph. Read the crosses from left to right. How many times do the visitors go down from one cross to the next?", "a": "2"}],
     "red": [
       {"q": "A line of best fit goes through (0, 80) and (10, 30). By how much does y fall when x goes up by 4?", "a": "20"},
       {"q": "Use the graph. On the 4-hour day, 900 people visited. How many fewer is that than the line predicts?", "a": "100"},
       {"q": "Two variables have negative correlation. Which statement must be true?", "a": "As one goes up, the other tends to go down"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A line of best fit goes downhill. What does this tell you?", "opts": ["As x goes up, y tends to go down", "x makes y go down", "Every cross is lower than the one before", "There is no correlation"], "ans": "A", "fs": "26",
    "why": ["✓", "That's causation: the line can't show it", "It's a trend, not a rule", "Downhill is negative correlation"], "notes": "B previews Part 2."}},
  {"short": "Causation", "title": "Correlation or causation?", "los": "Objective 2", "sectionAnim": "thirdvar",
   "concept": {"title": "Correlation does not mean causation",
    "points": ["Causation means a change in one variable makes the other change.",
               "Two variables can be correlated without one causing the other. Often a third variable affects both.",
               "Ask: could changing x on its own change y? Is there something else that makes both change?"],
    "key": "Correlated? Look for a third variable before you say cause.",
    "graph": B,
    "notes": "Ice cream doesn't cause sunburn: hot sunny weather causes both."},
   "pairs": [
    {"change": "a different pair of variables.",
     "method": {"title": "Find the third variable", "steps": [["Could changing x on its own change y?", "no"], ["What makes both go up?", "hot sunny weather"], ["Say it.", "correlation, not causation"]]},
     "ido": {"q": "Ice cream sales and sunburn cases are positively correlated. Does eating ice cream cause sunburn?", "steps": ["no", "hot sunny weather", "correlation, not causation"], "graph": B},
     "wedo": {"q": "In a primary school, shoe size and reading age are positively correlated. Do bigger feet cause better reading?", "steps": ["no", "getting older", "correlation, not causation"]}},
    {"change": "one pair that is causal.",
     "method": {"title": "Is it causal?", "steps": [["Could changing x on its own change y?", "yes: more revision, more learnt"], ["Is there an obvious third variable?", "not one that explains it all"], ["Decide.", "likely causal"]]},
     "ido": {"q": "Hours revising and test score are positively correlated. Is this likely to be causal?", "steps": ["yes", "no obvious one", "likely causal"]},
     "wedo": {"q": "The number of firefighters at a fire and the damage done are positively correlated. Is this likely to be causal?", "steps": ["no: more firefighters don't add damage", "the size of the fire", "not causal"]}},
    {"change": "the direction of the cause.",
     "method": {"title": "Which way round?", "steps": [["Does x make y change?", "rain makes people buy umbrellas"], ["Does y make x change?", "umbrellas don't make it rain"], ["Say which causes which.", "rain causes umbrella sales"]]},
     "ido": {"q": "Rainfall and umbrella sales are positively correlated. Which causes which?", "steps": ["yes", "no", "rain → umbrella sales"]},
     "wedo": {"q": "Temperature and ice cream sales are positively correlated. Which causes which?", "steps": ["yes", "no", "heat → ice cream sales"], "graph": A}}],
   "cloze": {"text": "If two variables are correlated, it does not always mean one {causes} the other. A {third} variable can affect both. Causation means a change in one variable makes the other {change}.",
             "extra": ["line", "median", "negative"]},
   "mcqs": [
    {"q": "Towns with more libraries have more crimes. What is the most likely reason?", "opts": ["Bigger towns have more of both", "Libraries cause crime", "Crime makes towns build libraries", "There is no correlation"], "ans": "A",
     "why": ["✓ population is the third variable", "Correlation isn't causation", "Still causation, the wrong way", "There is: more of one, more of the other"], "notes": "The third variable is the size of the town."},
    {"q": "Which pair is most likely to be causal?", "opts": ["Hours of exercise and fitness", "Shoe size and reading age", "Ice cream sales and drownings", "Firefighters and fire damage"], "ans": "A",
     "why": ["✓ exercising more improves fitness", "Age affects both", "Hot weather affects both", "The size of the fire affects both"], "notes": "Ask for the third variable in each wrong answer."}],
   "miscons": [
    {"who": "Leo", "task": "What does the graph tell you?",
     "lines": ["the crosses go uphill", "so there is positive correlation", "so eating ice cream causes sunburn"], "wrong": 2,
     "why": "Correlation doesn't show causation. Hot sunny weather makes people buy ice cream, and it also causes sunburn.",
     "fix": ["the crosses go uphill", "so there is positive correlation", "hot weather affects both: correlation, not causation"],
     "graph": B, "notes": "Would banning ice cream stop sunburn?"}],
   "activity": {"title": "Correlation or causation?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. What type of correlation does it show?", "a": "Positive"},
       {"q": "Use the graph. Does growing taller make a child read better?", "a": "No: getting older affects both"},
       {"q": "Use the graph. What is the reading age of the tallest child?", "a": "11"}],
     "yellow": [
       {"q": "Ice cream sales and drownings at the beach are positively correlated. What third variable affects both?", "a": "Hot weather"},
       {"q": "Which pair is more likely to be causal: (A) hours of practice and goals scored, or (B) the number of fire engines and fire damage?", "a": "A"},
       {"q": "Use the graph. How many children are taller than 130 cm but have a reading age below 9?", "a": "1"}],
     "red": [
       {"q": "Use the graph. The line goes through (110, 5) and (150, 11). By how much does reading age go up for every 20 cm of height?", "a": "3"},
       {"q": "Revising causes higher test scores. A line of best fit goes through (0, 30) and (10, 80). How many marks is each extra hour of revising worth?", "a": "5"},
       {"q": "Countries that eat more chocolate win more Nobel prizes. Which is the best explanation?", "a": "Richer countries have more of both"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The café owner",
    "context": "A café owner records how many ice creams and cold drinks she sells each day.",
    "question": "(a) The line goes through (20, 30) and (100, 70). For every 10 more ice creams, how many more cold drinks are sold? (b) Use the line to predict cold drinks on a day with 140 ice creams. (c) She says selling ice creams makes people buy cold drinks. Is she right?",
    "think": ["Change in y ÷ change in x, then × 10.", "Carry on along the line: 40 more ice creams after 100.", "What makes people buy both?"],
    "graph": CAFE,
    "answer": ["(a) 40 ÷ 80 = 0.5 per ice cream, so 5 per 10.", "(b) 70 + 4 × 5 = 90 cold drinks.", "(c) No: hot weather makes people buy both."],
    "notes": "(b) is a prediction beyond the data: fine for a short way, but less reliable."},
   "hinge": {"q": "In a primary school, shoe size and spelling score are positively correlated. Why?", "opts": ["Older children have bigger feet and spell better", "Bigger feet help spelling", "Good spelling makes feet grow", "It must be a mistake"], "ans": "A", "fs": "26",
    "why": ["✓ age is the third variable", "That's assuming causation", "Causation the wrong way", "The correlation is real"], "notes": "B and C are the same misconception."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: what type of correlation does it show?", "Negative"],
             ["LO1", "Graph 1: describe the correlation using both variables.", "As the temperature goes up, fewer hot drinks are sold"],
             ["LO1", "Graph 1: the line goes through (0, 100) and (25, 0). How many fewer hot drinks are sold for each extra °C?", "4"],
             ["LO2", "Does hot weather cause fewer hot drinks to be sold? Explain.", "Yes: people want cold drinks when it's hot"],
             ["LO2", "Ice cream sales and sunburn cases are correlated. Name the third variable.", "Hot sunny weather"]],
  "silver": [["LO1", "Graph 1: use the line to estimate sales at 12 °C.", "52"],
             ["LO1", "Graph 1: at what temperature does the line predict 60 hot drinks?", "10 °C"],
             ["LO2", "Towns with more doctors have more illness. Name a third variable.", "The number of people living there"],
             ["LO2", "Hours of sleep and tiredness: correlation only, or causation too?", "Causation: less sleep makes you tired"],
             ["LO1", "Give two variables you'd expect to have no correlation.", "e.g. house number and height"]],
  "gold": [["LO2", "Explain why correlation doesn't prove causation. Use your own example.", "e.g. shoe size and reading age: age affects both"],
           ["LO2", "Countries with more TVs per person have longer life expectancy. Would buying TVs help people live longer?", "No: richer countries have more of both"],
           ["LO1", "Graph 1: is it sensible to use the line to predict sales at 40 °C?", "No: it gives −60 drinks"],
           ["LO2", "How could you test whether revising causes higher scores?", "Change only the revision time; keep everything else the same"],
           ["LO1", "Graph 1: by how many does the line predict sales fall between 5 °C and 20 °C?", "60"]]},
 "exitA": [{"q": "Use the graph. The line goes through (0, 20) and (10, 70). As x goes up by 1, by how much does y go up?", "a": "5"},
           {"q": "Ice cream sales and drownings are positively correlated. Does eating ice cream cause drowning?", "a": "No: hot weather affects both"}],
 "exitAGraph": EXA,
 "exitB": [{"q": "Use the graph. The line goes through (0, 15) and (10, 75). As x goes up by 1, by how much does y go up?", "a": "6"},
           {"q": "In a primary school, shoe size and reading age are positively correlated. Do bigger feet cause better reading?", "a": "No: getting older affects both"}],
 "exitBGraph": EXB,
 "plenary": {"q": "Two variables are correlated. How could you decide whether one causes the other?",
   "follow": "Next lesson: another way to show bivariate data, the two-way table.",
   "graph": B,
   "notes": "Could changing x on its own change y? Is there a third variable?"},
}
save(Ld, "u10-l7")
