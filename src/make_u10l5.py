# Builds u10-l5.json: Year 8 Unit 10 Lesson 5, Using the line of best fit
import sys; sys.path.insert(0, "/home/claude/web/u10lib")
from common import *
from kw import KW

def line(x1, y1, x2, y2): return {"x1": x1, "y1": y1, "x2": x2, "y2": y2}
REVP = [(1, 30), (2, 40), (3, 40), (4, 55), (5, 55), (6, 65), (7, 70), (8, 80), (9, 85)]
REVL = line(0, 22, 10, 92)
def REV(**k): return sc(REVP, "Hours revising", "Test score", 0, 10, 0, 100, 1, 10, minor={"y": 2}, lobf=REVL, **k)
ICEP = [(10, 15), (12, 20), (14, 30), (16, 30), (18, 40), (20, 45), (22, 55), (24, 60), (26, 70), (28, 75)]
ICEL = line(8, 5.5, 30, 82.5)
def ICE(**k): return sc(ICEP, "Temperature (°C)", "Ice creams sold", 8, 30, 0, 90, 2, 10, minor={"y": 2}, lobf=ICEL, **k)
# a table with a missing value, and its graph
MISS1 = tbl(["Hours", "1", "2", "4", "5", "7", "8"], [["Score", 30, 36, 50, "?", 72, 78]])
MISS2 = tbl(["Temperature (°C)", "10", "14", "18", "22", "26"], [["Ice creams", 13, "?", 41, 55, 69]])
# Part 1 activity graph: points y ≈ 5x + 8
ACT1P = [(1, 15), (2, 16), (3, 25), (4, 26), (5, 35), (6, 36), (7, 45), (8, 46), (9, 55)]
ACT1 = sc(ACT1P, "Hours of practice", "Points", 0, 10, 0, 60, 1, 10, minor={"y": 2}, lobf=line(0, 8, 10, 58))
# Part 2: cars, line (0, 19) to (10, 2)
CARP = [(1, 17.5), (2, 15), (3, 14), (4, 12.5), (5, 10), (6, 9), (7, 7.5), (8, 5)]
ACT2 = sc(CARP, "Age (years)", "Price (£1000s)", 0, 10, 0, 20, 1, 2, lobf=line(0, 19, 10, 2))
CARS2 = sc(CARP, "Age (years)", "Price (£1000s)", 0, 16, 0, 20, 2, 2, lobf=line(0, 19, 11.2, 0))
# truncated axes: the same heights from 0 and from 140
HTP = [(142, 141), (147, 149), (150, 148), (153, 155), (158, 157), (161, 163), (166, 165), (170, 171)]
FULL = sc(HTP, "Height (cm)", "Arm span (cm)", 0, 180, 0, 180, 20, 20)
TRUNC = sc(HTP, "Height (cm)", "Arm span (cm)", 140, 175, 140, 175, 5, 5, minor=5, hl=[3])
TRUNC2 = sc([(62, 31), (65, 33.5), (68, 34), (70, 36.5), (73, 37), (75, 39.5), (78, 40)], "Mass (kg)", "Time (s)", 60, 80, 30, 42, 2, 2, minor={"y": 4}, hl=[4])
PLANT = sc([(2, 3), (4, 6.5), (6, 8), (8, 12), (10, 13.5), (12, 17), (14, 19), (16, 22.5), (18, 24), (20, 27.5)], "Day", "Height (cm)", 0, 40, 0, 60, 5, 10, minor={"y": 2}, lobf=line(0, 1, 40, 53))
EXA = sc(ACT1P, "Hours of practice", "Points", 0, 10, 0, 60, 1, 10, minor={"y": 2}, lobf=line(0, 8, 10, 58))
EXB = sc(CARP, "Age (years)", "Price (£1000s)", 0, 10, 0, 20, 1, 2, lobf=line(0, 19, 10, 2))

Ld = {
 "id": "U10-L5", "unit": "Year 8 · Bivariate data", "title": "Using the line of best fit",
 "objectives": [
  {"n": "1", "short": "Estimate inside", "head": "Estimate from the line (interpolate)",
   "text": "I can use a line of best fit to estimate a value inside the range of the data.",
   "pos": "Understand lines of best fit can be used to interpolate within a data set; be able to interpolate", "cycle": "Part 1"},
  {"n": "2", "short": "Outside and axes", "head": "Extrapolate, and truncated axes",
   "text": "I can say when an estimate is outside the data (extrapolation) and how reliable it is, and read graphs whose axes don't start at 0.",
   "pos": "Understand extrapolation predicts outside the data set; understand truncating axes can make data easier to interpret; be able to extrapolate and truncate axes appropriately", "cycle": "Part 2"}],
 "timing": TIMING("estimate from a line of best fit", "judge extrapolation and read truncated axes"), "pace": PACE,
 "resources": "Rulers. Exit ticket B slips.",
 "prereq": [
  {"title": "Line of best fit", "remind": "A straight line through the middle of the crosses, following the trend.", "eg": "about as many crosses above as below"},
  {"title": "Reading a scale", "remind": "Gap between labels ÷ number of squares = one square.", "eg": "10 in 2 squares: 5 a square"},
  {"title": "Range of the data", "remind": "From the smallest value to the largest.", "eg": "ages 1 to 8 years"}],
 "explore": {"title": "slide along the line",
  "intro": "Slide to choose an x value. The dashed lines go up to the line of best fit and across to read the estimate. The shaded strip is where the data is.",
  "prompts": ["Inside the shaded strip, what do we call the estimate?", "Slide right past the data. What happens to the estimate?", "Can a test score be more than 100?", "Press Start the axis at 40. Why is it easier to read?"]},
 "keywords": [KW["interpolation"], KW["extrapolation"], KW["line of best fit"], KW["axis"]],
 "doNow": [
  {"tag": "YESTERDAY · U10 L4 Lines of best fit", "q": "Find the mean point of (2, 4), (4, 8) and (6, 9).", "a": "(4, 7)"},
  {"tag": "LAST WEEK · U10 L1 Univariate and bivariate data", "q": "A table records the height and the mass of 18 students. How many values are in the table altogether?", "a": "36"},
  {"tag": "LAST MONTH · U9 L1 Types of data", "q": "Is the number of goals scored in a match discrete or continuous?", "a": "Discrete"},
  {"tag": "LAST YEAR · Y7 U11 L5 Rectilinear shapes", "q": "An L-shape is a 10 cm by 6 cm rectangle with a 4 cm by 3 cm rectangle cut from one corner. What is its area?", "a": "48 cm²"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Estimate inside", "title": "Estimate from the line", "los": "Objective 1", "sectionAnim": "interp",
   "concept": {"title": "Up to the line, then across",
    "points": ["A line of best fit lets us estimate a value we don't have.",
               "Go up from the x value to the line, then across to read the y value. Or go across from a y value to the line, then down.",
               "Estimating inside the range of the data is called interpolation. It is an estimate, so it may not be exact."],
    "key": "Up to the line, then across.",
    "graph": REV(guide=[{"x": 4.5}]),
    "notes": "4.5 hours: up to the line, across: about 53. Ask: why isn't it a cross we can read directly?"},
   "pairs": [
    {"change": "a different graph.",
     "method": {"title": "Estimate y from x", "steps": [["Find the x value on the x-axis.", "4.5 hours"], ["Go up to the line of best fit.", "dashed line up"], ["Go across to the y-axis and read it.", "about 53"]]},
     "ido": {"q": "Use the line of best fit to estimate the score for 4.5 hours of revising.", "steps": ["4.5", "up to the line", "about 53"], "graph": REV(guide=[{"x": 4.5}])},
     "wedo": {"q": "Use the line of best fit to estimate the ice creams sold at 17 °C.", "steps": ["17", "up to the line", "about 37"], "graph": ICE()}},
    {"change": "start from the y-axis.",
     "method": {"title": "Estimate x from y", "steps": [["Find the y value on the y-axis.", "70"], ["Go across to the line of best fit.", "dashed line across"], ["Go down to the x-axis and read it.", "about 7 hours"]]},
     "ido": {"q": "A student scored 70. Use the line of best fit to estimate how long they revised.", "steps": ["70", "across to the line", "about 7 hours"], "graph": REV(guide=[{"y": 70}])},
     "wedo": {"q": "On one day 60 ice creams were sold. Estimate the temperature.", "steps": ["60", "across to the line", "about 23.5 °C"], "graph": ICE()}},
    {"change": "a different missing value.",
     "method": {"title": "Fill a gap in a table", "steps": [["Find the known value of the missing pair.", "5 hours"], ["Use the line of best fit to estimate.", "up and across"], ["Write the estimate in the gap.", "about 57"]]},
     "ido": {"q": "One score is missing. Use the line of best fit on the revising graph to estimate it.", "steps": ["5 hours", "up and across", "about 57"], "graph": MISS1},
     "wedo": {"q": "One value is missing. Use the line of best fit on the ice cream graph to estimate it.", "steps": ["14 °C", "up and across", "about 26"], "graph": MISS2}}],
   "cloze": {"text": "To estimate a y value, go {up} from the x value to the line of best fit, then {across} to the y-axis. Estimating inside the range of the data is called {interpolation}. The answer is an {estimate}, not an exact value.",
             "extra": ["extrapolation", "mean", "down"]},
   "mcqs": [
    {"q": "A line of best fit passes through (0, 10) and (10, 60). What does it estimate y to be when x = 4?", "opts": ["30", "40", "24", "34"], "ans": "A",
     "why": ["✓ 10 + 4 × 5", "4 × 10: forgot the line starts at 10", "4 × 6", "Added 4 to 30"], "notes": "The line goes up 5 for each 1 across."},
    {"q": "Estimating a value inside the range of the data using a line of best fit is called…", "opts": ["Interpolation", "Extrapolation", "Correlation", "The mean point"], "ans": "A",
     "why": ["✓ inter = between", "That's outside the data", "That's the relationship", "That's the centre of the data"], "notes": "Inter (between) vs extra (outside)."}],
   "miscons": [
    {"who": "Ruby", "task": "Use the line of best fit to estimate the score for 6 hours.",
     "lines": ["find 6 hours on the x-axis", "go up to the cross nearest to 6 hours", "read across: 65"], "wrong": 1,
     "why": "Ruby read a cross, not the line. The estimate comes from the line of best fit, which uses the trend of all the crosses.",
     "fix": ["find 6 hours on the x-axis", "go up to the line of best fit", "read across: about 64"],
     "graph": REV(guide=[{"x": 6}]), "notes": "Here the cross and the line are close; with a far-off cross they wouldn't be."}],
   "activity": {"title": "Estimate from the line", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. Go up from 2 hours to the line of best fit. What value do you read across?", "a": "18"},
       {"q": "Use the graph. Estimate the points for 6.5 hours of practice.", "a": "About 40"},
       {"q": "Use the graph. Estimate the hours of practice for 43 points.", "a": "About 7"}],
     "yellow": [
       {"q": "A line of best fit passes through (0, 12) and (10, 52). Estimate y when x = 6.5.", "a": "38"},
       {"q": "A line of best fit passes through (0, 5) and (8, 45). Estimate x when y = 30.", "a": "5"},
       {"q": "Hours: 1, 2, 4, ?, 8. Points: 13, 18, 28, 38, 48. The line of best fit passes through (0, 8) and (10, 58). Estimate the missing hours.", "a": "6"}],
     "red": [
       {"q": "Use the graph. Two students estimated the points for 6.5 hours as 41 and 47. Which estimate is better?", "a": "41"},
       {"q": "Use the graph. Estimate how many extra points each extra hour of practice gives.", "a": "5"},
       {"q": "Use the line of best fit through (0, 8) and (10, 58) to estimate the points for 14 hours.", "a": "78"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "To estimate y from an x value using a line of best fit, you…", "opts": ["go up to the line, then across", "go up to the nearest cross, then across", "go across to the line, then up", "find the mean of the y values"], "ans": "A", "fs": "26",
    "why": ["✓", "Use the line, not a cross", "That's for x from y, and it goes down", "That ignores x"], "notes": "B is Ruby's mistake."}},
  {"short": "Outside and axes", "title": "Extrapolate, and truncated axes", "los": "Objective 2", "sectionAnim": "extrap",
   "concept": {"title": "Outside the data, and broken axes",
    "points": ["Estimating outside the range of the data is called extrapolation. It is less reliable: the pattern may not carry on.",
               "Extrapolating too far can give silly answers, like a negative price or a test score over 100.",
               "A truncated axis starts at a value other than 0 (shown by a zigzag). It spreads the crosses out so they are easier to read. Check where each axis starts."],
    "key": "Inside: interpolation (reliable). Outside: extrapolation (less reliable).",
    "graph": CARS2,
    "notes": "Ask: what does the line say a 12-year-old car is worth? Can a price be negative?"},
   "pairs": [
    {"change": "a different value.",
     "method": {"title": "Inside or outside?", "steps": [["Find the range of the data.", "1 to 9 hours"], ["Is the value inside or outside it?", "12 is outside"], ["Inside: interpolation. Outside: extrapolation.", "extrapolation: less reliable"]]},
     "ido": {"q": "The data goes from 1 to 9 hours of revising. Is estimating the score for 12 hours interpolation or extrapolation? Is it reliable?", "steps": ["1 to 9", "outside", "extrapolation, less reliable"], "graph": REV()},
     "wedo": {"q": "The data goes from 10 °C to 28 °C. Is estimating the ice creams sold at 20 °C interpolation or extrapolation? Is it reliable?", "steps": ["10 to 28", "inside", "interpolation, reliable"], "graph": ICE()}},
    {"change": "a different context.",
     "method": {"title": "Extrapolate and judge", "steps": [["Extend the line of best fit.", "past 9 hours"], ["Read the estimate.", "12 hours: 106"], ["Is it sensible?", "no: scores stop at 100"]]},
     "ido": {"q": "Use the line of best fit to estimate the score for 12 hours of revising. Is the answer sensible?", "steps": ["extend", "about 106", "no: over 100"], "graph": REV(guide=[{"x": 9.9}])},
     "wedo": {"q": "Use the line of best fit to estimate the price of a 13-year-old car. Is the answer sensible?", "steps": ["extend", "below 0", "no: a price can't be negative"], "graph": CARS2}},
    {"change": "a different truncated axis.",
     "method": {"title": "Read a truncated axis", "steps": [["Where does the axis start?", "140, not 0"], ["What is one small square worth?", "1 cm"], ["Count from the label below.", "150 + 3 = 153"]]},
     "ido": {"q": "The axes start at 140. What is the height of the ringed student?", "steps": ["140", "1 cm", "153 cm"], "graph": TRUNC},
     "wedo": {"q": "The axes start at 60 and 30. What time did the ringed runner take?", "steps": ["30", "0.5 s", "37 s"], "graph": TRUNC2}}],
   "cloze": {"text": "Estimating outside the range of the data is called {extrapolation}. It is less {reliable}, because the pattern may not carry on. An axis that doesn't start at 0 is {truncated}, and it spreads the crosses {out}.",
             "extra": ["interpolation", "origin", "mean"]},
   "mcqs": [
    {"q": "Which graph's x-axis is truncated?", "graphs": [FULL, TRUNC, sc(HTP, "Height (cm)", "Arm span (cm)", 0, 180, 140, 175, 20, 5), sc(HTP, "Height (cm)", "Arm span (cm)", 0, 180, 0, 180, 30, 30)], "opts": ["A", "B", "C", "D"], "ans": "B",
     "why": ["Both axes start at 0", "✓ starts at 140, with a zigzag", "Only the y-axis is truncated", "Both start at 0"], "notes": "Look for the zigzag and the first label."},
    {"q": "The data for a line of best fit goes from 2 to 10 years. Which estimate is the least reliable?", "opts": ["At 25 years", "At 6 years", "At 9 years", "At 3 years"], "ans": "A",
     "why": ["✓ far outside the data", "Inside the data", "Inside the data", "Inside the data"], "notes": "The further outside, the less reliable."}],
   "miscons": [
    {"who": "Tom", "task": "The line of best fit for children's ages (2 to 12 years) and heights rises 6 cm a year. Estimate the height of a 40-year-old.",
     "lines": ["a 12-year-old is about 150 cm", "28 more years at 6 cm a year is 168 cm more", "so a 40-year-old is about 318 cm tall"], "wrong": 2,
     "why": "Tom's working is right, but the answer isn't sensible: people stop growing. Extrapolating so far outside the data (2 to 12 years) is not reliable.",
     "fix": ["a 12-year-old is about 150 cm", "but 40 is far outside the data, and people stop growing", "so the line can't be used: extrapolation here isn't reliable"],
     "notes": "Ask: would you trust the line at 13 years? At 20? Where does it stop making sense?"}],
   "activity": {"title": "Extrapolate, and truncated axes", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the graph. The data goes from 1 to 8 years. Is estimating the price of a 5-year-old car interpolation or extrapolation?", "a": "Interpolation"},
       {"q": "Use the graph. Is estimating the price of a 9.5-year-old car interpolation or extrapolation?", "a": "Extrapolation"},
       {"q": "Use the graph. Estimate the price of a 10-year-old car, in £1000s.", "a": "About 2"}],
     "yellow": [
       {"q": "The same line goes on downhill. It estimates a 14-year-old car's price as below £0. Is that sensible?", "a": "No: a price can't be negative"},
       {"q": "A y-axis starts at 140 cm with labels every 5 cm and 5 small squares between labels. A cross is 3 small squares above 150. What height is it?", "a": "153 cm"},
       {"q": "Why might a graph's axis start at 140 instead of 0?", "a": "To spread the crosses out so they're easier to read"}],
     "red": [
       {"q": "Ice creams: data from 10 °C to 28 °C. The line of best fit passes through (10, 12.5) and (28, 75.5). Estimate the sales at 35 °C.", "a": "About 100"},
       {"q": "A line of best fit for 6 to 12-year-olds shows heights rising 6 cm a year. Should you use it to estimate the height of a 30-year-old?", "a": "No: people stop growing"},
       {"q": "The x values of seven crosses are 1, 2, 3, 5, 6, 8 and 8. What is the median x value?", "a": "5"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The bean plant",
    "context": "A class measured a bean plant every two days for 20 days and drew a line of best fit.",
    "question": "(a) Estimate the height on day 15. (b) Estimate the height on day 40. (c) Which estimate is more reliable?",
    "think": ["Day 15 is inside the data. Go up to the line, then across.", "Day 40 is outside. Read from the extended line.", "Will the plant keep growing at the same rate?"],
    "graph": PLANT,
    "answer": ["(a) About 20.5 cm (interpolation).", "(b) About 53 cm (extrapolation).", "(c) Day 15: it's inside the data. The plant may stop growing so fast, so day 40 is less reliable."],
    "notes": "Ask students for reasons the pattern might not continue."},
   "hinge": {"q": "Data: hours of sleep from 5 to 10. Which estimate is extrapolation?", "opts": ["At 12 hours", "At 6 hours", "At 9.5 hours", "At 7 hours"], "ans": "A", "fs": "26",
    "why": ["✓ outside 5 to 10", "Inside", "Inside", "Inside"], "notes": "Check the range first."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: estimate the points for 3 hours.", "About 23"],
             ["LO1", "Graph 1: estimate the hours for 33 points.", "About 5"],
             ["LO2", "Graph 1: the data goes from 1 to 9 hours. Is estimating at 12 hours interpolation or extrapolation?", "Extrapolation"],
             ["LO2", "Graph 2: where does each axis start?", "x at 140, y at 140"],
             ["LO2", "Graph 2: what is one small square worth on each axis?", "1 cm"]],
  "silver": [["LO1", "Graph 1: estimate the points for 7.5 hours.", "About 45.5"],
             ["LO2", "Graph 1: estimate the points for 12 hours. How reliable is it?", "About 68; less reliable (extrapolation)"],
             ["LO2", "Graph 2: read the arm span of the student who is 166 cm tall.", "165 cm"],
             ["LO1", "Graph 1: how many extra points does each extra hour give, roughly?", "About 5"],
             ["LO2", "Why does Graph 2 start at 140?", "To spread the crosses out: all the data is between 140 and 175"]],
  "gold": [["LO2", "Graph 1: using the line, how many points would 0 hours give? Is that sensible?", "8: possible, but it's outside the data"],
           ["LO2", "Give a reason a line of best fit might stop working for large x values.", "e.g. a maximum score, people stop growing"],
           ["LO1", "Graph 1: a student scored 50 points. Estimate their hours.", "About 8.4"],
           ["LO2", "Graph 2 is redrawn with both axes from 0 to 180. What happens to the crosses?", "They're squashed into one corner: harder to read"],
           ["LO2", "Explain the difference between interpolation and extrapolation.", "Inside the data vs outside it; inside is more reliable"]]},
 "exitA": [{"q": "Use the graph. Estimate the points for 5 hours of practice.", "a": "33"},
           {"q": "The data on a scatter diagram goes from 2 to 9 years. Is estimating the value at 15 years interpolation or extrapolation?", "a": "Extrapolation"}],
 "exitAGraph": EXA,
 "exitB": [{"q": "Use the graph. Estimate the price of a 3-year-old car, in £1000s.", "a": "About 14"},
           {"q": "The data on a scatter diagram goes from 10 °C to 25 °C. Is estimating the sales at 18 °C interpolation or extrapolation?", "a": "Interpolation"}],
 "exitBGraph": EXB,
 "plenary": {"q": "When is an estimate from a line of best fit reliable, and when isn't it?",
   "follow": "Next lesson: the median and range of each variable on a scatter graph.",
   "graph": CARS2,
   "notes": "Inside the data: reliable (interpolation). Outside: less so (extrapolation), and can be impossible."},
}
save(Ld, "u10-l5")
