# Builds u10-l4.json: Year 8 Unit 10 Lesson 4, Lines of best fit
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def line(x1, y1, x2, y2): return {"x1": x1, "y1": y1, "x2": x2, "y2": y2}
def side(pts, L, margin=0.5):  # crosses above and below a line; every cross must be clearly on one side
    f = lambda x: L["y1"] + (L["y2"] - L["y1"]) / (L["x2"] - L["x1"]) * (x - L["x1"])
    a = b = 0
    for x, y in pts:
        r = y - f(x); assert abs(r) >= margin, (x, y, r)
        if r > 0: a += 1
        else: b += 1
    return a, b
def G10(pts, **k): return sc(pts, k.pop("xt", ""), k.pop("yt", ""), 0, 10, 0, 10, 1, 1, **k)

# Part 1
BAL1P = [(1, 2.6), (2, 1.6), (3, 4.4), (4, 3.2), (5, 6.1), (6, 4.8), (7, 7.6), (8, 6.4)]; BAL1L = line(0, 1, 10, 9)
BAL2P = [(1, 9.5), (2, 8.6), (3, 7.5), (4, 7.0), (5, 5.6), (6, 3.4), (7, 4.6), (8, 1.8)]; BAL2L = line(0, 9, 10, 1)
assert side(BAL1P, BAL1L) == (4, 4) and side(BAL2P, BAL2L) == (6, 2)
BAL1 = G10(BAL1P, xt="Hours of practice", yt="Score", lobf=BAL1L); BAL2 = G10(BAL2P, xt="Age (years)", yt="Value (£100s)", lobf=BAL2L)
MP1 = tbl(["x", "2", "4", "5", "7", "7"], [["y", 10, 14, 15, 21, 20]]); MP2 = tbl(["x", "1", "3", "4", "6", "6"], [["y", 20, 16, 15, 10, 9]])
ICEP = [(10, 15), (12, 20), (14, 30), (16, 30), (18, 40), (20, 45), (22, 55), (24, 60), (26, 70), (28, 75)]
ICE = sc(ICEP, "Temperature (°C)", "Ice creams sold", 8, 30, 0, 80, 2, 10, minor={"y": 2})
TVP = [(0.5, 80), (1, 70), (1.5, 85), (2, 60), (3, 72), (4, 50), (5, 62), (6, 40), (7, 55), (8, 35)]
TV = sc(TVP, "TV (hours a day)", "Test score", 0, 9, 0, 100, 1, 10, minor={"y": 2})
# Part 1 activity graph: crosses, line A (through the origin, too steep) and line B (the line of best fit)
ACT1P = [(1, 4.1), (2, 3.4), (3, 5.1), (4, 4.4), (5, 6.2), (6, 5.3), (7, 7.1), (8, 6.2), (9, 8.2)]
LA, LB = line(0, 0, 10, 7), line(0, 3, 10, 8)
assert side(ACT1P, LB) == (5, 4) and side(ACT1P, LA) == (9, 0)
ACT1 = G10(ACT1P, xt="Hours of practice", yt="Score", lines=[dict(LA, c="#E5484D", t="A"), dict(LB, c="#4A6CF7", t="B")])
# Part 2
REVP = [(1, 30), (2, 40), (3, 40), (4, 55), (5, 55), (6, 65), (7, 70), (8, 80), (9, 85)]
REVL = sc(REVP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, lobf=line(0, 22, 10, 92), res=True)
BAD1P = [(1, 1.5), (2, 1.2), (3, 2.4), (4, 2.6), (5, 3.5), (6, 3.3), (7, 4.4), (8, 4.6)]
BAD1 = G10(BAD1P, xt="Hours of practice", yt="Score", lobf=line(0, 0, 10, 10))
BAD2P = [(1, 8.6), (2, 8.2), (3, 6.9), (4, 6.6), (5, 5.4), (6, 4.9), (7, 3.6), (8, 3.1)]
BAD2 = G10(BAD2P, xt="Age (years)", yt="Value (£100s)", lobf=line(0, 3, 10, 8))
SPOSP = [(1, 2.3), (2, 2.8), (3, 3.9), (4, 4.3), (5, 5.4), (6, 5.8), (7, 6.9), (8, 7.3)]
SPOS = G10(SPOSP, xt="Height (×10 cm)", yt="Shoe size", lobf=line(0, 1.3, 10, 9.3))
WNEGP = [(1, 9.0), (2, 6.2), (3, 8.1), (4, 4.6), (5, 6.9), (6, 3.2), (7, 5.6), (8, 2.4)]
WNEG = G10(WNEGP, xt="Distance (km)", yt="Customers (×10)", lobf=line(0, 9, 10, 2))
DIST1 = G10([(1, 2.8), (3, 1.4), (5, 6), (7, 3.6), (9, 9.2)], xt="x", yt="y", lines=[dict(line(0, 1, 10, 9), c="#4A6CF7", t="A")], lobf=line(0, 1, 10, 9), res=True)  # distances 1, 2, 1, 3, 1 to line A
DIST2 = G10([(1, 5.2), (3, 8.6), (5, 1), (7, 4.4), (9, 3.8)], xt="x", yt="y", lines=[dict(line(0, 9, 10, 1), c="#4A6CF7", t="A")], lobf=line(0, 9, 10, 1), res=True)  # distances 3, 2, 4, 1, 2 to line A
# Part 2 activity graph: a downhill line
ACT2P = [(1, 8.7), (2, 7.2), (3, 7.4), (4, 5.5), (5, 5.8), (6, 3.9), (7, 4.1), (8, 2.3), (9, 2.4)]
ACT2 = G10(ACT2P, xt="Age (years)", yt="Value (£100s)", lobf=line(0, 9.5, 10, 1))
# problem: quiz practice and points, lines A and B
QP = [(1, 14), (2, 13), (3, 23), (4, 21), (5, 31), (6, 29), (7, 39), (8, 37), (9, 42)]
QA, QB = line(0, 0, 10, 80), line(0, 8, 10, 48)
assert side(QP, QB, 1) == (4, 5) and side(QP, QA, 1) == (1, 8)
QUIZ = sc(QP, "Practice (hours)", "Quiz points", 0, 10, 0, 60, 1, 10, minor={"y": 2}, lines=[dict(QA, c="#E5484D", t="A"), dict(QB, c="#4A6CF7", t="B")])
# exit tickets
EXAP = [(1, 1.5), (2, 3.9), (3, 3.1), (4, 5.5), (5, 4.7), (6, 7.1), (7, 6.3), (8, 8.7)]; EXAL = line(0, 1.5, 10, 9.5)
EXBP = [(1, 9.5), (2, 7.1), (3, 7.9), (4, 5.5), (5, 6.3), (6, 3.9), (7, 4.7), (8, 2.3), (9, 3.1)]; EXBL = line(0, 9.5, 10, 1.5)
assert side(EXAP, EXAL) == (4, 4) and side(EXBP, EXBL) == (5, 4)
def opt(pts, L): return G10(pts, lobf=L, aspect=1.0)
OPTP = [(1, 2.2), (2, 2.4), (3, 3.6), (4, 3.8), (5, 5.0), (6, 5.1), (7, 6.3), (8, 6.4)]

Ld = {
 "id": "U10-L4", "unit": "Year 8 · Bivariate data", "title": "Lines of best fit",
 "objectives": [
  {"n": "1", "short": "Draw the line", "head": "Draw a line of best fit",
   "text": "I can draw a line of best fit: a straight line through the middle of the crosses, with about as many above it as below.",
   "pos": "Understand the line of best fit does not necessarily pass through the origin; be able to draw a line of best fit", "cycle": "Part 1"},
  {"n": "2", "short": "Judge the line", "head": "Good line? What it shows",
   "text": "I can judge whether a line is a good line of best fit, and connect the line to the correlation.",
   "pos": "Understand the line of best fit minimises the distance between it and the plotted points; connect the line of best fit to correlation; examples and non-examples", "cycle": "Part 2"}],
 "timing": TIMING("draw a line of best fit", "judge a line and link it to correlation"), "pace": PACE,
 "resources": "Rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "The mean", "remind": "Add the values, then divide by how many there are.", "eg": "2, 4, 9: 15 ÷ 3 = 5"},
  {"title": "Correlation", "remind": "Rising crosses: positive. Falling: negative. Close to a line: strong.", "eg": "crosses falling, spread out: weak negative"},
  {"title": "Coordinates", "remind": "(x, y): across, then up.", "eg": "(4, 7)"}],
 "explore": {"title": "drag the line",
  "intro": "Drag the two blue handles to place a line through the crosses. The counter shows how many crosses are above and below, and the total distance from the crosses to your line. Make the total as small as you can.",
  "prompts": ["Can you get the same number of crosses above and below?", "What happens to the total distance when the line goes through (0, 0)?", "Press Show the best line. How close were you?", "Does the best line go through any of the crosses?"]},
 "keywords": [KW["line of best fit"], KW["correlation"], KW["trend"], KW["outlier"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L3 Correlation", "q": "As the temperature goes up, the number of coats sold tends to go down. What type of correlation is that?", "a": "Negative"},
  {"tag": "LAST WEEK · U9 L12 The 'average' Year 8 student", "q": "The mean height of 4 students is 150 cm. What is their total height, in cm?", "a": "600"},
  {"tag": "LAST MONTH · U8 L12 Percentage change with speed, distance and time", "q": "What do you multiply by to increase an amount by 20%?", "a": "1.2"},
  {"tag": "LAST YEAR · Y7 U11 L4 Exploring rectangles", "q": "A rectangle has an area of 24 cm² and a length of 6 cm. What is its width, in cm?", "a": "4"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Draw the line", "title": "Draw a line of best fit", "los": "Objective 1", "sectionAnim": "lobfdraw",
   "concept": {"title": "A line through the middle",
    "points": ["A line of best fit is one straight line that follows the trend of the crosses.",
               "It goes through the middle: about as many crosses above it as below. It passes close to the mean point (mean of the x values, mean of the y values).",
               "It doesn't have to go through (0, 0), or through any of the crosses. Draw it with a ruler, across the whole spread of the data."],
    "key": "Straight, through the middle, balanced.",
    "graph": BAL1,
    "notes": "Ask: does this line join any of the crosses? (No, and it doesn't need to.)"},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Check the balance", "steps": [["Count the crosses above the line.", "4"], ["Count the crosses below the line.", "4"], ["About the same? Then it's balanced.", "balanced"]]},
     "ido": {"q": "How many crosses are above the line, and how many below? Is it balanced?", "steps": ["4 above", "4 below", "balanced"], "graph": BAL1},
     "wedo": {"q": "How many crosses are above the line, and how many below? Is it balanced?", "steps": ["6 above", "2 below", "not balanced"], "graph": BAL2}},
    {"change": "different data.",
     "method": {"title": "Find the mean point", "steps": [["Find the mean of the x values.", "25 ÷ 5 = 5"], ["Find the mean of the y values.", "80 ÷ 5 = 16"], ["The mean point is (mean x, mean y).", "(5, 16)"]]},
     "ido": {"q": "Find the mean point of this data.", "steps": ["5", "16", "(5, 16)"], "graph": MP1},
     "wedo": {"q": "Find the mean point of this data.", "steps": ["4", "14", "(4, 14)"], "graph": MP2}},
    {"change": "a negative trend.",
     "method": {"title": "Draw the line", "steps": [["Mark the mean point.", "(19, 44)"], ["Line up a ruler through it, following the trend.", "rising"], ["Check the balance, then draw across the data.", "5 above, 5 below"]]},
     "ido": {"q": "Draw a line of best fit.", "steps": ["mean point", "follow the trend", "balance"], "graph": ICE},
     "wedo": {"q": "Draw a line of best fit.", "steps": ["mean point", "follow the trend", "balance"], "graph": TV}}],
   "cloze": {"text": "A line of best fit is a {straight} line that follows the trend. It has about as many crosses {above} it as below it, and passes close to the mean {point}. It does not have to go through the {origin}.",
             "extra": ["curved", "every", "outlier"]},
   "mcqs": [
    {"q": "Which of these is true about a line of best fit?", "opts": ["About as many crosses are above it as below it", "It must go through (0, 0)", "It must join the first and last cross", "It must pass through at least half of the crosses"], "ans": "A",
     "why": ["✓", "Only if the data happens to go there", "Those two crosses could be unusual", "It might not pass through any"], "notes": "B is the most common mistake."},
    {"q": "What is the mean point of (2, 3), (4, 7) and (6, 8)?", "opts": ["(4, 6)", "(6, 8)", "(12, 18)", "(4, 7)"], "ans": "A",
     "why": ["✓ 12 ÷ 3 = 4, 18 ÷ 3 = 6", "That's the last cross", "Totals, not means", "That's the middle cross"], "notes": "C: forgot to divide."}],
   "miscons": [
    {"who": "Ali", "task": "Draw a line of best fit.",
     "lines": ["the crosses rise, so the correlation is positive", "a line of best fit always starts at (0, 0)", "so I drew my line from (0, 0) through the crosses"], "wrong": 1,
     "why": "A line of best fit goes through the middle of the crosses, wherever that takes it. Here, starting at (0, 0) leaves almost every cross below the line.",
     "fix": ["the crosses rise, so the correlation is positive", "the line goes through the middle, with about as many above as below", "so it starts at about (0, 1), not (0, 0)"],
     "graph": BAD1, "notes": "Ask: how many crosses are above Ali's line? How many below?"}],
   "activity": {"title": "Draw a line of best fit", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. How many crosses are above line B? How many are below it?", "a": "5 above, 4 below"},
       {"q": "Find the mean of the x values 1, 3, 6, 7 and 8.", "a": "5"},
       {"q": "Find the mean point of (2, 5), (4, 9), (6, 10) and (8, 16).", "a": "(5, 10)"}],
     "yellow": [
       {"q": "Use the graph. Which line, A or B, is the better line of best fit?", "a": "B"},
       {"q": "A line of best fit passes through the mean point (5, 7) and through (0, 12). What is its y value at x = 10?", "a": "2"},
       {"q": "Which is true? A: A line of best fit must go through (0, 0). B: It must go through every cross. C: It should have about as many crosses above it as below.", "a": "C"}],
     "red": [
       {"q": "Use the graph. Line A goes through (0, 0). Why is it not a good line of best fit?", "a": "The crosses are not balanced: too many above"},
       {"q": "A line of best fit passes through the mean point (6, 40) and through (0, 10). What is its y value at x = 10?", "a": "60"},
       {"q": "Two lines both have 4 crosses above and 4 below. How else could you decide which is the better line of best fit?", "a": "The one the crosses are closer to"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Which graph shows a well-drawn line of best fit?", "graphs": [opt(OPTP, line(0, 0, 10, 10)), opt(OPTP, line(0, 1, 10, 7.4)), opt(OPTP, line(1, 2.2, 8, 6.4)), opt(OPTP, line(0, 4.3, 10, 4.3))], "opts": ["A", "B", "C", "D"], "ans": "B", "fs": "26",
    "why": ["Forced through (0, 0): crosses all below", "✓ through the middle, balanced", "Joins the first and last cross only", "Flat: ignores the trend"], "notes": "C: joining two crosses is a common shortcut."}},
  {"short": "Judge the line", "title": "Good line? What it shows", "los": "Objective 2", "sectionAnim": "lobfdist",
   "concept": {"title": "The best line is the closest line",
    "points": ["The dashed lines show how far each cross is from the line. The line of best fit makes the total of these distances as small as possible.",
               "The direction of the line shows the type: uphill is positive, downhill is negative.",
               "How close the crosses are to the line shows the strength. With no correlation, there is no sensible line of best fit."],
    "key": "Closest overall. Uphill: positive. Downhill: negative.",
    "graph": REVL,
    "notes": "The total distance idea is what makes it the 'best' fit."},
   "pairs": [
    {"change": "a different mistake.",
     "method": {"title": "Good line or not?", "steps": [["Does it follow the trend?", "yes, rising"], ["Is it balanced?", "no: 8 below, 0 above"], ["Say why it is or isn't good.", "not good: too high"]]},
     "ido": {"q": "Is this a good line of best fit? Explain.", "steps": ["rising", "all below", "no: it's too steep"], "graph": BAD1},
     "wedo": {"q": "Is this a good line of best fit? Explain.", "steps": ["crosses fall", "line rises", "no: wrong direction"], "graph": BAD2}},
    {"change": "a different line.",
     "method": {"title": "Line to correlation", "steps": [["Uphill or downhill?", "uphill"], ["Close to the line, or spread out?", "close"], ["Describe the correlation.", "strong positive"]]},
     "ido": {"q": "What type and strength of correlation does this show?", "steps": ["uphill", "close", "strong positive"], "graph": SPOS},
     "wedo": {"q": "What type and strength of correlation does this show?", "steps": ["downhill", "spread out", "weak negative"], "graph": WNEG}},
    {"change": "different distances.",
     "method": {"title": "Compare total distances", "steps": [["Add the distances for line A.", "1 + 2 + 1 + 3 + 1 = 8"], ["Add the distances for line B.", "2 + 3 + 2 + 3 + 2 = 12"], ["Smaller total: the better fit.", "line A"]]},
     "ido": {"q": "The distances from five crosses to line A are 1, 2, 1, 3 and 1 squares. To line B they are 2, 3, 2, 3 and 2. Which line fits better?", "steps": ["8", "12", "line A"], "graph": DIST1},
     "wedo": {"q": "The distances to line A are 3, 2, 4, 1 and 2 squares. To line B they are 1, 2, 2, 1 and 1. Which line fits better?", "steps": ["12", "7", "line B"], "graph": DIST2}}],
   "cloze": {"text": "The line of best fit makes the total {distance} from the crosses to the line as small as possible. If the line goes uphill, the correlation is {positive}. If the crosses are close to the line, the correlation is {strong}. With no correlation there is no sensible line of best {fit}.",
             "extra": ["negative", "origin", "weak"]},
   "mcqs": [
    {"q": "Which graph shows a good line of best fit?", "graphs": [opt(OPTP, line(0, 5.5, 10, 2)), opt(OPTP, line(0, 2, 10, 9.5)), opt(OPTP, line(0, 1, 10, 7.4)), opt(OPTP, line(2, 0, 9, 10))], "opts": ["A", "B", "C", "D"], "ans": "C",
     "why": ["Wrong direction", "Too high: most crosses below", "✓", "Far too steep"], "notes": "Check direction first, then balance."},
    {"q": "The total distance from the crosses to line A is 9 squares. For line B it is 14 squares. Which line fits better?", "opts": ["Line A", "Line B", "They fit equally well", "You can't tell"], "ans": "A",
     "why": ["✓ smaller total distance", "Bigger total: further away", "9 and 14 aren't equal", "The totals tell you"], "notes": "The best fit has the smallest total distance."}],
   "miscons": [
    {"who": "Zoe", "task": "Which is the better line of best fit, A or B?",
     "lines": ["line A goes through (0, 0)", "line B doesn't go through any of the crosses", "so line A must be the line of best fit"], "wrong": 2,
     "why": "A line of best fit doesn't need to go through (0, 0) or through any cross. Line A has 1 cross above it and 8 below. Line B goes through the middle, so the total distance to it is much smaller.",
     "fix": ["line A goes through (0, 0)", "line B doesn't go through any of the crosses", "but line B is balanced and closer to the crosses overall, so B is better"],
     "graph": QUIZ, "notes": "Ask: how far from line A are the crosses it misses?"}],
   "activity": {"title": "Good line? What it shows", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. Does the line of best fit go uphill or downhill?", "a": "Downhill"},
       {"q": "Use the graph. So what type of correlation does it show?", "a": "Negative"},
       {"q": "The distances from five crosses to a line are 1, 3, 2, 0 and 2 squares. What is the total distance?", "a": "8"}],
     "yellow": [
       {"q": "Should you draw a line of best fit on a graph that shows no correlation?", "a": "No"},
       {"q": "Line A's total distance is 15 squares. The distances to line B are 2, 1, 3, 2, 1 and 2 squares. What is line B's total, and which line fits better?", "a": "11; line B"},
       {"q": "A line of best fit slopes downhill and the crosses are close to it. Describe the correlation.", "a": "Strong negative"}],
     "red": [
       {"q": "A line of best fit passes through (2, 30) and (8, 60). What is its y value at x = 0?", "a": "20"},
       {"q": "Two crosses are added exactly on the line of best fit. Does the total distance change?", "a": "No"},
       {"q": "Use the line of best fit through (0, 5) and (10, 25) to estimate y when x = 7.", "a": "19"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "Practice and quiz points",
    "context": "Two students drew lines on the same scatter graph of practice hours and quiz points. Ella drew line A from (0, 0). Finn drew line B.",
    "question": "(a) Which is the better line of best fit? (b) How many crosses are above line B? (c) Use line B: how many points would you expect after 5 hours?",
    "think": ["Count the crosses above and below each line.", "Which line are the crosses closer to?", "Go up from 5 hours to line B, then across."],
    "graph": QUIZ,
    "answer": ["(a) Line B: it goes through the middle. Line A starts at (0, 0) and 8 of the 9 crosses are below it.", "(b) 4 crosses (and 5 below).", "(c) 28 points."],
    "notes": "Ask: why did Ella start at (0, 0)? Is 0 hours of practice really 0 points?"},
   "hinge": {"q": "A line of best fit slopes uphill and the crosses are spread a long way from it. Describe the correlation.", "opts": ["Weak positive", "Strong positive", "Weak negative", "No correlation"], "ans": "A", "fs": "26",
    "why": ["✓", "Spread out means weak", "Uphill means positive", "There is a trend, so there is a line"], "notes": "B: strength comes from closeness, not slope."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: how many crosses are above line B? How many are below?", "5 above, 4 below"],
             ["LO1", "Graph 1: which line is the line of best fit?", "B"],
             ["LO2", "Graph 1: does line B go uphill or downhill? What type of correlation?", "Uphill: positive"],
             ["LO1", "Table 2: find the mean of the x values.", "5"],
             ["LO1", "Table 2: find the mean of the y values.", "38"]],
  "silver": [["LO1", "Table 2: plot the crosses and mark the mean point.", "Mean point (5, 38)"],
             ["LO1", "Table 2: draw a line of best fit through the mean point.", "About (0, 18) to (10, 58)"],
             ["LO2", "Graph 1: why is line A not a good line of best fit?", "All the crosses are above it: it's too low"],
             ["LO2", "Your Table 2 line: is the correlation strong or weak? How do you know?", "Strong: the crosses are close to the line"],
             ["LO2", "Two lines have total distances of 18 and 11 squares. Which is the better fit?", "The one with 11"]],
  "gold": [["LO1", "Your Table 2 line: what y value does it give at x = 0? Explain why it isn't 0.", "About 18: the data doesn't start at (0, 0)"],
           ["LO2", "Explain why a line through the first and last crosses might not be the line of best fit.", "Those two crosses could be unusual; the line must fit all of them"],
           ["LO2", "Can a line of best fit go through none of the crosses? Explain.", "Yes: it only needs to be closest overall"],
           ["LO1", "A line passes through the mean point (4, 20) and (0, 8). What is its y value at x = 10?", "38"],
           ["LO2", "Why is there no sensible line of best fit when there is no correlation?", "There's no trend for a line to follow"]]},
 "exitA": [{"q": "Use the graph. How many crosses are above the line of best fit?", "a": "4"},
           {"q": "The distances from five crosses to a line are 2, 1, 0, 3 and 1 squares. What is the total distance?", "a": "7"}],
 "exitAGraph": G10(EXAP, lobf=EXAL),
 "exitB": [{"q": "Use the graph. How many crosses are above the line of best fit?", "a": "5"},
           {"q": "The distances from six crosses to a line are 1, 2, 2, 0, 3 and 1 squares. What is the total distance?", "a": "9"}],
 "exitBGraph": G10(EXBP, lobf=EXBL),
 "plenary": {"q": "What makes a line the line of best fit?",
   "follow": "Next lesson: using the line of best fit to estimate values.",
   "graph": REVL,
   "notes": "Straight, follows the trend, balanced, smallest total distance. Doesn't have to go through (0, 0) or any cross."},
}
save(Ld, "u10-l4")
