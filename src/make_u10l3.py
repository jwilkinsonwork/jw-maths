# Builds u10-l3.json: Year 8 Unit 10 Lesson 3, Correlation
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def P(lab, d, s, seed, n=10, cap=None, ring=None):
    o = {"pts": corr(d, s, n, seed), "lab": lab}
    if cap: o["cap"] = cap
    if ring is not None: o["ring"] = ring
    return o
STRONG, WEAK = 0.25, 1.6
INTRO = scats([P("A", 1, STRONG, 3, cap="positive"), P("B", -1, STRONG, 4, cap="negative"), P("C", 0, 0, 5, cap="none")], cols=3)
ACT1 = scats([P("A", 1, STRONG, 11), P("B", 0, 0, 12), P("C", -1, STRONG, 13), P("D", 1, WEAK, 14), P("E", -1, WEAK, 15), P("F", 0, 0, 16)], cols=3)
ACT2 = scats([P("A", 1, STRONG, 21), P("B", -1, WEAK, 22), P("C", -1, STRONG, 23), P("D", 1, WEAK, 24), P("E", 0, 0, 25), P("F", 1, STRONG, 26)], cols=3)
STRWK = scats([P("A", 1, STRONG, 31, cap="strong"), P("B", 1, WEAK, 32, cap="weak")], cols=2)

REVP = [(1, 30), (2, 40), (3, 40), (4, 55), (5, 55), (6, 65), (7, 70), (8, 80), (9, 85)]
REV = sc(REVP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2})
CARP = [(1, 18), (2, 16), (2, 14), (3, 13), (4, 12), (5, 9), (6, 10), (7, 6), (8, 5), (9, 4)]
CARS = sc(CARP, "Age (years)", "Price (£1000s)", 0, 10, 0, 20, 1, 2)
ICEP = [(10, 15), (12, 20), (14, 30), (16, 30), (18, 40), (20, 45), (22, 55), (24, 60), (26, 70), (28, 75)]
ICE = sc(ICEP, "Temperature (°C)", "Ice creams sold", 8, 30, 0, 80, 2, 10, minor={"y": 2})
TVP = [(0.5, 80), (1, 70), (1.5, 85), (2, 60), (3, 72), (4, 50), (5, 62), (6, 40), (7, 55), (8, 35)]
TV = sc(TVP, "TV (hours a day)", "Test score", 0, 9, 0, 100, 1, 10, minor={"y": 2})
# LO2 single graphs
TREEP = [(2, 1.5), (3, 2), (4, 3), (5, 3.5), (6, 4.5), (7, 5), (8, 6), (9, 7)]
TREE = sc(TREEP, "Age (years)", "Height (m)", 0, 10, 0, 8, 1, 1)
HRP = [(30, 78), (60, 80), (90, 70), (120, 74), (150, 64), (180, 70), (210, 60), (240, 66), (270, 58)]
HR = sc(HRP, "Exercise (minutes a week)", "Resting heart rate", 0, 300, 50, 90, 60, 10, minor={"y": 2})
SNEGP = [(1, 9.5), (2, 8.5), (3, 7.8), (4, 6.5), (5, 5.8), (6, 4.6), (7, 3.9), (8, 2.8)]
SNEG = sc(SNEGP, "Distance from town (km)", "House price (£100 000s)", 0, 10, 0, 10, 1, 1)
WPOSP = [(1, 3), (2, 6), (3, 2), (4, 7), (5, 4), (6, 8), (7, 5), (8, 9), (9, 6)]
WPOS = sc(WPOSP, "Sleep (hours)", "Reaction score", 0, 10, 0, 10, 1, 1)
OUT1P = [(1, 30), (2, 40), (3, 45), (4, 55), (5, 60), (6, 70), (7, 75), (8, 30), (9, 90)]
OUT1 = sc(OUT1P, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2})
OUT2P = [(10, 15), (12, 20), (14, 30), (16, 30), (18, 40), (20, 45), (22, 15), (24, 60), (26, 70), (28, 75)]
OUT2 = sc(OUT2P, "Temperature (°C)", "Ice creams sold", 8, 30, 0, 80, 2, 10, minor={"y": 2})
SHOP = [(11, 22), (13, 28), (14, 30), (16, 38), (18, 44), (19, 46), (21, 54), (23, 58), (24, 14), (26, 68), (28, 74)]
SHOPG = sc(SHOP, "Temperature (°C)", "Ice creams sold", 8, 30, 0, 80, 2, 10, minor={"y": 2})
# exit tickets
EXA = sc([(1, 18), (2, 16.5), (3, 14.5), (4, 13), (5, 11), (6, 9.5), (7, 8), (8, 6)], "Age (years)", "Price (£1000s)", 0, 10, 0, 20, 1, 2)
EXB = sc([(4, 40), (5, 60), (5, 35), (6, 55), (6, 70), (7, 50), (7, 75), (8, 65), (9, 80), (9, 55)], "Sleep (hours)", "Test score", 0, 10, 0, 100, 1, 10)

def G4(lab, d, s, seed): return scats([P(" ", d, s, seed)], cols=1)

Ld = {
 "id": "U10-L3", "unit": "Year 8 · Bivariate data", "title": "Correlation",
 "objectives": [
  {"n": "1", "short": "Type of correlation", "head": "Positive, negative or none",
   "text": "I can recognise positive, negative and no correlation on a scatter graph, and say what it means.",
   "pos": "Understand correlation means how two sets of data relate; be able to recognise correlation on a scatter chart", "cycle": "Part 1"},
  {"n": "2", "short": "Strong or weak", "head": "Strong or weak: describe it",
   "text": "I can say whether correlation is strong or weak, spot an outlier, and describe the trend in context.",
   "pos": "Be able to describe general trends in a bivariate data set from a scatter graph; experience describing relationships", "cycle": "Part 2"}],
 "timing": TIMING("recognise positive, negative and no correlation", "say if it is strong or weak and describe it"), "pace": PACE,
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Reading a scatter graph", "remind": "Each cross is one person or object: across for one value, up for the other.", "eg": "(6, 65): 6 hours, score 65"},
  {"title": "Left to right", "remind": "Read a graph from left to right, like a sentence.", "eg": "going up from left to right means the values rise"},
  {"title": "Tends to", "remind": "'Tends to' means usually, not always.", "eg": "taller people tend to have bigger feet"}],
 "explore": {"title": "the correlation slider",
  "intro": "Slide to change the correlation and watch the crosses. Then try Guess it: name the correlation of a new graph each time.",
  "prompts": ["Slide fully right. What do the crosses do from left to right?", "Slide fully left. What changes?", "Where on the slider is there no pattern?", "In Guess it, how do you tell strong from weak?"]},
 "keywords": [KW["correlation"], KW["trend"], KW["outlier"], KW["scatter graph"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L2 Representing bivariate data", "q": "A score axis goes up in 10s with 5 small squares between labels. What is one small square worth?", "a": "2"},
  {"tag": "LAST WEEK · U9 L11 Averages from charts and tables", "q": "A bar chart shows 0 pets: 3 students, 1 pet: 8 students, 2 pets: 5 students. What is the mode number of pets?", "a": "1"},
  {"tag": "LAST MONTH · U8 L11 Speed, distance and time", "q": "A car travels 240 km in 4 hours. What is its average speed in km/h?", "a": "60"},
  {"tag": "LAST YEAR · Y7 U11 L3 Cutting and combining shapes", "q": "An L-shape is made of a 6 cm by 4 cm rectangle and a 3 cm by 2 cm rectangle. What is its total area?", "a": "30 cm²"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Type of correlation", "title": "Positive, negative or none", "los": "Objective 1", "sectionAnim": "corrturn",
   "concept": {"title": "How two variables relate",
    "points": ["Correlation describes how two variables are related.",
               "Positive: as one goes up, the other tends to go up. The crosses rise from left to right (A).",
               "Negative: as one goes up, the other tends to go down. The crosses fall from left to right (B). No correlation: no pattern (C)."],
    "key": "Read from left to right: up, down, or no pattern?",
    "graph": INTRO,
    "notes": "Ask for a real example of each: hours revising and score (positive), age of a car and price (negative), shoe size and test score (none)."},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Name the correlation", "steps": [["Read the crosses from left to right.", "they rise"], ["Up: positive. Down: negative. No pattern: none.", "rising"], ["Name it.", "positive correlation"]]},
     "ido": {"q": "What type of correlation does the graph show?", "steps": ["rise", "up", "positive"], "graph": REV},
     "wedo": {"q": "What type of correlation does the graph show?", "steps": ["fall", "down", "negative"], "graph": CARS}},
    {"change": "a different pair of variables.",
     "method": {"title": "Predict without a graph", "steps": [["Imagine one variable going up.", "temperature rises"], ["What does the other tend to do?", "fewer hot chocolates sold"], ["Name the correlation.", "negative"]]},
     "ido": {"q": "What type of correlation would you expect between the outside temperature and the number of hot chocolates sold?", "steps": ["warmer", "fewer sold", "negative"]},
     "wedo": {"q": "What type of correlation would you expect between people's heights and their arm spans?", "steps": ["taller", "longer arm span", "positive"]}},
    {"change": "a different trend.",
     "method": {"title": "Say it in words", "steps": [["Name the correlation.", "positive"], ["Use 'as … goes up, … tends to …'.", "as temperature goes up"], ["Finish in context.", "ice cream sales tend to go up"]]},
     "ido": {"q": "Describe the correlation in a sentence.", "steps": ["positive", "as temperature goes up", "sales tend to go up"], "graph": ICE},
     "wedo": {"q": "Describe the correlation in a sentence.", "steps": ["negative", "as TV time goes up", "scores tend to go down"], "graph": TV}}],
   "cloze": {"text": "{Correlation} describes how two variables are related. If one tends to go up as the other goes up, it is {positive}. If one tends to go down as the other goes up, it is {negative}. If there is no pattern, there is {no} correlation.",
             "extra": ["mean", "always", "outlier"]},
   "mcqs": [
    {"q": "Which graph shows negative correlation?", "graphs": [G4("", 1, STRONG, 41), G4("", 0, 0, 42), G4("", -1, STRONG, 43), G4("", 1, WEAK, 44)], "opts": ["A", "B", "C", "D"], "ans": "C",
     "why": ["Rises: positive", "No pattern", "✓ falls from left to right", "Rises: positive (weak)"], "notes": "Read from left to right."},
    {"q": "As temperature goes up, sales of woolly hats tend to go down. What type of correlation is that?", "opts": ["Negative", "Positive", "No correlation", "Strong"], "ans": "A",
     "why": ["✓ one up, the other down", "That's both going up", "There is a pattern", "Strong says how close, not which way"], "notes": "D: strength isn't a type of correlation."}],
   "miscons": [
    {"who": "Kai", "task": "What type of correlation does the graph show?",
     "lines": ["I read the crosses from left to right", "they go down, which is bad", "so there is no correlation"], "wrong": 2,
     "why": "Crosses that fall from left to right show negative correlation. 'No correlation' means there is no pattern at all, and there is a clear pattern here.",
     "fix": ["I read the crosses from left to right", "they go down", "so there is negative correlation"],
     "graph": CARS, "notes": "Ask: is there a pattern? If yes, it isn't 'no correlation'."}],
   "activity": {"title": "Positive, negative or none", "mins": 7,
    "tiers": {"green": [
       {"q": "Use graphs A to F. How many of them show positive correlation?", "a": "2"},
       {"q": "Use graph C. From left to right, do the crosses tend to go up, go down, or neither?", "a": "Down"},
       {"q": "So what type of correlation does graph C show?", "a": "Negative"}],
     "yellow": [
       {"q": "What type of correlation would you expect between the outside temperature and the number of hot chocolates sold?", "a": "Negative"},
       {"q": "Use graphs A to F. How many of them show no correlation?", "a": "2"},
       {"q": "A scatter graph of children's ages and heights shows positive correlation. Which sentence describes it best? A: As age goes up, height tends to go up. B: Older children are always taller. C: Height goes up by the same amount every year.", "a": "A"}],
     "red": [
       {"q": "What type of correlation would you expect between shoe size and maths test score?", "a": "None"},
       {"q": "A graph of hours practised and score shows positive correlation. Ali practised 2 hours more than Ben. Must Ali have scored more?", "a": "No: it's a tendency, not a rule"},
       {"q": "Graphs A and D both show positive correlation. In which one are the crosses closer to a straight line?", "a": "A"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "The crosses on a scatter graph go down from left to right. What type of correlation is it?", "opts": ["Negative", "Positive", "No correlation", "Strong positive"], "ans": "A", "fs": "26",
    "why": ["✓", "That rises from left to right", "There's a pattern", "It falls, so it can't be positive"], "notes": "B and D: reading right to left."}},
  {"short": "Strong or weak", "title": "Strong or weak: describe it", "los": "Objective 2", "sectionAnim": "strength",
   "concept": {"title": "Strong, weak and outliers",
    "points": ["Strong correlation: the crosses lie close to a straight line (A).",
               "Weak correlation: the crosses follow the trend but are spread out (B).",
               "An outlier is a cross that doesn't fit the pattern. Describe correlation fully: strength, type, and what it means in context."],
    "key": "Strength = how close to a line. Type = which way.",
    "graph": STRWK,
    "notes": "Strength and type are separate: a correlation can be strong and negative."},
   "pairs": [
    {"change": "a different strength and type.",
     "method": {"title": "Strong or weak?", "steps": [["Imagine a straight line through the middle of the crosses.", "a falling line"], ["Are the crosses close to it, or spread out?", "close"], ["Close: strong. Spread out: weak.", "strong negative"]]},
     "ido": {"q": "Is the correlation strong or weak? What type is it?", "steps": ["falling line", "close", "strong negative"], "graph": SNEG},
     "wedo": {"q": "Is the correlation strong or weak? What type is it?", "steps": ["rising line", "spread out", "weak positive"], "graph": WPOS}},
    {"change": "a different graph.",
     "method": {"title": "Spot the outlier", "steps": [["Find the general pattern.", "rising"], ["Find the cross far from the pattern.", "8 hours, score 30"], ["Give its coordinates.", "(8, 30)"]]},
     "ido": {"q": "Which cross is an outlier? Give its coordinates.", "steps": ["rising", "8 hours", "(8, 30)"], "graph": OUT1},
     "wedo": {"q": "Which cross is an outlier? Give its coordinates.", "steps": ["rising", "22 °C", "(22, 15)"], "graph": OUT2}},
    {"change": "a different graph to describe.",
     "method": {"title": "Describe it fully", "steps": [["Strength and type.", "strong positive"], ["'As … goes up, … tends to …'.", "as age goes up"], ["Finish in context.", "height tends to go up"]]},
     "ido": {"q": "Describe the correlation fully.", "steps": ["strong positive", "as age goes up", "height tends to go up"], "graph": TREE},
     "wedo": {"q": "Describe the correlation fully.", "steps": ["weak negative", "as exercise goes up", "resting heart rate tends to go down"], "graph": HR}}],
   "cloze": {"text": "When the crosses lie close to a straight line, the correlation is {strong}. When they are spread out, it is {weak}. A cross that doesn't fit the pattern is an {outlier}. Always describe correlation in {context}.",
             "extra": ["positive", "mean", "always"]},
   "mcqs": [
    {"q": "Which graph shows strong negative correlation?", "graphs": [G4("", -1, WEAK, 51), G4("", 1, STRONG, 52), G4("", -1, STRONG, 53), G4("", 0, 0, 54)], "opts": ["A", "B", "C", "D"], "ans": "C",
     "why": ["Negative, but weak", "Strong, but positive", "✓ falls, close to a line", "No correlation"], "notes": "A: right type, wrong strength."},
    {"q": "Which is the best description of a weak positive correlation between hours of sleep and test score?", "opts": ["Students who sleep more tend to score a little higher, but not always", "Students who sleep more always score higher", "Students who sleep more score lower", "Sleep and test score are not related"], "ans": "A",
     "why": ["✓ tends to, and weak: not always", "'Always' would be a perfect line", "That's negative", "That's no correlation"], "notes": "B: weak correlation has lots of exceptions."}],
   "miscons": [
    {"who": "Sam", "task": "Describe the correlation fully.",
     "lines": ["the crosses fall from left to right", "they are close to a straight line", "so it is strong positive correlation, because it's strong"], "wrong": 2,
     "why": "Sam mixed up strength and type. Falling from left to right is negative. Strong says how close the crosses are to a line, not which way they go.",
     "fix": ["the crosses fall from left to right", "they are close to a straight line", "so it is strong negative correlation"],
     "graph": SNEG, "notes": "Ask: can a correlation be strong and negative? (Yes.)"}],
   "activity": {"title": "Strong or weak: describe it", "mins": 7,
    "tiers": {"green": [
       {"q": "Use graphs A to F. How many of them show strong correlation?", "a": "3"},
       {"q": "Use graph B. Are the crosses close to a straight line, or spread out?", "a": "Spread out"},
       {"q": "So is the correlation in graph B strong or weak?", "a": "Weak"}],
     "yellow": [
       {"q": "A scatter graph has crosses at (1, 3), (2, 5), (3, 6), (4, 8), (5, 2), (6, 11), (7, 13). Which cross is the outlier? Give its x value.", "a": "5"},
       {"q": "Use graph D. Which describes it fully? A: strong positive. B: weak positive. C: weak negative.", "a": "B"},
       {"q": "Use graphs A to F. Which graph shows weak negative correlation?", "a": "B"}],
     "red": [
       {"q": "Mo says: 'The correlation between revision and score is strong, so every student who revised more scored more.' Is Mo right?", "a": "No: strong means close to a line, not that every pair fits"},
       {"q": "Which shows the closer link between two variables: a weak positive correlation or a strong negative correlation?", "a": "Strong negative"},
       {"q": "Crosses lie close to the line y = 2x: (1, 2), (2, 4.2), (3, 5.8), (4, 8.1), (5, 10). If the pattern carries on, roughly what y would you expect at x = 7?", "a": "About 14"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The ice cream shop",
    "context": "An ice cream shop recorded the temperature and the number of ice creams sold on eleven days. On one day the shop closed at lunchtime.",
    "question": "(a) Describe the correlation fully. (b) Which day was the shop probably closed early? Give the temperature. (c) Should the shop use that day to plan how many ice creams to make?",
    "think": ["Which way do most crosses go? How close to a line are they?", "Which cross doesn't fit the pattern?", "Does the outlier show a normal day?"],
    "graph": SHOPG,
    "answer": ["(a) Strong positive: as the temperature goes up, sales tend to go up.", "(b) 24 °C: only 14 sold, far below the pattern.", "(c) No: it's an outlier caused by closing early, not by the weather."],
    "notes": "Outliers often have a reason. Ask students to suggest one before revealing."},
   "hinge": {"q": "Which graph shows weak positive correlation?", "graphs": [G4("", 1, STRONG, 61), G4("", -1, WEAK, 62), G4("", 1, WEAK, 63), G4("", 0, 0, 64)], "opts": ["A", "B", "C", "D"], "ans": "C", "fs": "26",
    "why": ["Positive, but strong", "Weak, but negative", "✓ rises, spread out", "No correlation"], "notes": "D: weak isn't the same as none: there's still a trend."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: which graphs show positive correlation?", "B, E and F"],
             ["LO1", "Graph 1: which graph shows no correlation?", "C"],
             ["LO1", "Graph 1: is the correlation in D positive or negative?", "Negative"],
             ["LO1", "Graph 2: what type of correlation does it show?", "Negative"],
             ["LO1", "What type of correlation would you expect between people's height and their arm span?", "Positive"]],
  "silver": [["LO2", "Graph 1: which graphs show strong correlation?", "B, D and F"],
             ["LO2", "Graph 1: describe the correlation in A fully.", "Weak negative"],
             ["LO2", "Graph 2: give the coordinates of the outlier.", "(2, 5)"],
             ["LO2", "Graph 2: describe the correlation in a sentence.", "Strong negative: as phone use goes up, sleep tends to go down"],
             ["LO1", "Predict the correlation between the outside temperature and the number of coats sold. Explain.", "Negative: when it's warmer, fewer people buy coats"]],
  "gold": [["LO2", "Explain how a correlation can be strong and negative at the same time.", "Strong = close to a line; negative = it falls. They describe different things."],
           ["LO2", "Graph 2: suggest a reason for the outlier.", "e.g. that student was ill, or the data was recorded wrongly"],
           ["LO1", "Give an example of two variables with no correlation.", "e.g. shoe size and favourite number"],
           ["LO2", "Graph 1: put B, E and F in order from strongest to weakest.", "F and B (strong) then E (weak)"],
           ["LO2", "Graph 2: a student uses their phone for 7 hours a day. Estimate how long they sleep, and say why it's only an estimate.", "About 6.5 hours: it follows the trend, but the correlation isn't perfect"]]},
 "exitA": [{"q": "Use the graph. What type of correlation does it show?", "a": "Negative"},
           {"q": "Is the correlation on the graph strong or weak?", "a": "Strong"}],
 "exitAGraph": EXA,
 "exitB": [{"q": "Use the graph. What type of correlation does it show?", "a": "Positive"},
           {"q": "Is the correlation on the graph strong or weak?", "a": "Weak"}],
 "exitBGraph": EXB,
 "plenary": {"q": "How do you describe a scatter graph's correlation fully?",
   "follow": "Next lesson: drawing a line of best fit through the crosses.",
   "graph": STRWK,
   "notes": "Strength (strong or weak), type (positive, negative or none) and what it means in context."},
}
save(Ld, "u10-l3")
