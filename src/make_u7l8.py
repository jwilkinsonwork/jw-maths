# Builds u7-l8.json: Year 8 Unit 7 Lesson 8, Displacement-time graphs (2)
import sys, math; sys.path.insert(0, "/home/claude/web/u7lib")
from common import *
from kw import KW

def rect_path(a, b):  # corners in order, starting at (0, 0), side a first
    return [(0, 0), (a, 0), (a, b), (0, b), (0, 0)]
def tri_path(s):
    return [(0, 0), (s, 0), (s / 2, s * math.sqrt(3) / 2), (0, 0)]
def disp(path, speed=1, step=0.5):
    pts, t = [], 0.0
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        L_ = math.hypot(x1 - x0, y1 - y0); n = max(1, int(round(L_ / (speed * step))))
        for i in range(n):
            f = i / n; x, y = x0 + f * (x1 - x0), y0 + f * (y1 - y0)
            pts.append((round(t + f * L_ / speed, 3), round(math.hypot(x, y), 3)))
        t += L_ / speed
    pts.append((round(t, 3), 0.0)); return pts
SQ = disp(rect_path(10, 10)); RE = disp(rect_path(6, 8)); TR = disp(tri_path(10))
DY = "Displacement (m)"; DX = "Time (seconds)"
SQG = rl([0, 40, 5], [0, 16, 2], DX, DY, lines=[L(SQ)], dots=[D(10, 10, "(10, 10)", dx=-1.8), D(30, 10, "(30, 10)", dx=1.8)], xl=10, yl=4)
REG = rl([0, 28, 2], [0, 12, 1], DX, DY, lines=[L(RE)], dots=[D(6, 6, "(6, 6)", dx=-1.6), D(14, 10, "(14, 10)", dy=0), D(20, 8, "(20, 8)", dx=1.8)], xl=4, yl=2)
BOTH = rl([0, 28, 2], [0, 30, 2], DX, "Metres", lines=[L(RE, "accent3", "B", 21, 10.5), L([(0, 0), (28, 28)], "accent1", "A", 22, 25)], xl=4, yl=4)
TRG = rl([0, 30, 5], [0, 12, 1], DX, DY, lines=[L(TR)], xl=5, yl=2)

Ld = {
 "id": "U7-L8", "unit": "Year 8 · Real-life graphs", "title": "Displacement-time graphs (2)",
 "objectives": [
  {"n": "1", "short": "Round a shape", "head": "Sketch displacement for journeys round shapes",
   "text": "I can sketch the displacement-time graph for a walk around a 2-D shape, using the straight-line distance from the start.",
   "pos": "Be able to sketch displacement-time graphs for journeys around 2-D shapes, interpreting displacement as the straight-line distance from the start", "cycle": "Part 1"},
  {"n": "2", "short": "Distance or displacement?", "head": "Compare distance-time and displacement-time graphs",
   "text": "I can draw the distance-time and displacement-time graphs for the same journey, and explain how they differ.",
   "pos": "Understand the difference between distance-time and displacement-time graphs for the same journey", "cycle": "Part 2"}],
 "timing": TIMING("sketch displacement for journeys round shapes", "compare distance-time and displacement-time graphs"), "pace": PACE,
 "resources": "Exit ticket B slips. Rulers. Optional: a metre stick or tape to walk a square in the classroom.",
 "prereq": [
  {"title": "Perimeter", "remind": "Add up all the sides.", "eg": "a 6 m by 8 m rectangle: 28 m"},
  {"title": "Displacement", "remind": "How far from the start, in a straight line.", "eg": "walk 3 m out and 1 m back: displacement 2 m"},
  {"title": "Time from speed", "remind": "Time = distance ÷ speed.", "eg": "10 m at 2 m/s: 5 seconds"}],
 "explore": {"title": "the walk around a shape",
  "intro": "A walker goes round a shape at 1 m/s, starting at the red dot. The dashed line is the displacement: the straight-line distance back to the start. Watch both graphs build.",
  "prompts": ["On which sides does the displacement graph go up in a straight line? Why?",
              "Where is the walker furthest from the start?",
              "Why does the distance-time graph never go down?",
              "Which shape gives a displacement graph like an arch?"]},
 "keywords": [KW["displacement"], KW["distance travelled"], KW["perimeter"], KW["distance-time graph"]],
 "doNow": [
  {"tag": "YESTERDAY · U7 L7 Displacement-time graphs (1)", "q": "A section goes from (3, 30) to (5, 0), in hours and km. What is the speed on the way back?", "a": "30 ÷ 2 = 15 km/h"},
  {"tag": "LAST WEEK · U7 L4 Sketching", "q": "A curve goes through (0, 0) and (5, 20). What is the average rate between these points?", "a": "20 ÷ 5 = 4"},
  {"tag": "LAST MONTH · U5 L4 Estimation", "q": "Estimate 49 × 21 by rounding each number to 1 significant figure.", "a": "50 × 20 = 1000"},
  {"tag": "LAST YEAR · Y7 U7 L8 Corresponding angles", "q": "Two parallel lines are crossed by a straight line. One angle is 115°. Find the corresponding angle, and the angle next to that on the straight line.", "a": "115° and 65°"}],
 "work": {"dn2": True, "dn3": True},
 "cycles": [
  {"short": "Round a shape", "title": "Sketch displacement for journeys round shapes", "los": "Objective 1", "sectionAnim": "square",
   "concept": {"title": "Displacement is a straight line back to the start",
    "points": ["Walking round a shape, the displacement is the straight-line distance from the start, not the distance walked.",
               "Walking straight away from the start: the graph is a straight line. Walking along a side that isn't pointing away: the graph curves.",
               "The furthest point is often the opposite corner. Back at the start, the displacement is 0."],
    "key": "Work out the displacement at each corner, then join them: straight when heading straight away or back, curved otherwise.",
    "graph": SQG,
    "notes": "Walk a square in the room if you can. Ask: how far am I from the start now? Now?"},
   "pairs": [
    {"change": "a rectangle instead of a square.",
     "method": {"title": "Corner by corner", "steps": [["Time to each corner: distance ÷ speed.", "10 s, 20 s, 30 s, 40 s"], ["Displacement at each corner.", "10 m, the diagonal (about 14 m), 10 m, 0"], ["Join them: straight or curved?", "straight, curve up, curve down, straight"]]},
     "ido": {"q": "Kai walks round a square with sides of 10 m at 1 m/s, starting at a corner. Sketch his displacement-time graph.", "steps": ["Corners at 10, 20, 30 and 40 seconds", "10 m, about 14 m, 10 m, 0", "Straight up, curve, curve, straight down"], "graph": rl([0, 40, 5], [0, 16, 2], DX, DY, xl=10, yl=4)},
     "wedo": {"q": "Mia walks round a 6 m by 8 m rectangle at 1 m/s, along a 6 m side first. The diagonal is 10 m. Sketch her displacement-time graph.", "steps": ["Corners at 6, 14, 20 and 28 seconds", "6 m, 10 m, 8 m, 0", "Straight up, curve up, curve down, straight down"], "graph": rl([0, 28, 2], [0, 12, 1], DX, DY, xl=4, yl=2)}},
    {"change": "a triangle instead of a circle.",
     "method": {"title": "Curved paths", "steps": [["Where is the furthest point?", "halfway round: across the circle"], ["What is the displacement there?", "the diameter, 10 m"], ["Sketch the shape: smooth up, smooth down.", "an arch from 0 to 10 and back to 0"]]},
     "ido": {"q": "Zara runs once round a circular track of diameter 10 m at a steady speed. Sketch her displacement-time graph.", "steps": ["Furthest halfway round", "10 m: the diameter", "A smooth arch"], "graph": rl([0, 10, 1], [0, 12, 1], "Time", DY, sketch=True)},
     "wedo": {"q": "Ben walks round an equilateral triangle with sides of 10 m at 1 m/s. Sketch his displacement-time graph.", "steps": ["Corners at 10, 20, 30 seconds: 10 m, 10 m, 0", "Middle of the far side: a bit closer (about 8.7 m)", "Straight up, a dip and back up, straight down"], "graph": rl([0, 30, 5], [0, 12, 1], DX, DY, xl=5, yl=2)}},
    {"change": "a square instead of a rectangle.",
     "method": {"title": "Which shape?", "steps": [["Read the corners from the graph.", "6 m at 6 s, 10 m at 14 s, 8 m at 20 s"], ["What does each side length tell you?", "first side 6 m, second side 8 m"], ["Name the shape.", "a 6 m by 8 m rectangle"]]},
     "ido": {"q": "The graph shows a walk at 1 m/s. What shape was walked round?", "steps": ["Straight to 6 m at 6 s: a 6 m side", "Then 8 s to the next corner: an 8 m side", "A 6 m by 8 m rectangle"], "graph": REG},
     "wedo": {"q": "The graph shows a walk at 1 m/s. What shape was walked round?", "steps": ["Straight to 10 m at 10 s", "Corners every 10 seconds, four sides", "A square with sides of 10 m"], "graph": SQG}}],
   "cloze": {"text": "Displacement is the {straight}-line distance from the start. Walking straight away from the start gives a straight section. Walking along a side that turns gives a {curved} section. The greatest displacement is often at the {opposite} corner. Back at the start, the displacement is {0}.",
             "extra": ["perimeter", "steeper", "flat"]},
   "mcqs": [
    {"q": "Kai walks round a square of side 10 m at 1 m/s. What is his displacement after 30 seconds?", "opts": ["10 m", "30 m", "0 m", "20 m"], "ans": "A",
     "why": ["✓ He's at the third corner, one side from the start", "That's the distance walked", "He's back at 40 seconds", "That's two sides"], "notes": "B: mixing up distance walked and displacement."},
    {"q": "On the second side of a square, what does the displacement graph look like?", "opts": ["A curve going up", "A straight line going up", "Flat", "Going down"], "ans": "A",
     "why": ["✓ He's walking across, not straight away, so it curves", "Only straight away from the start gives a straight line", "He is still getting further away", "He's still moving away from the start"], "notes": "B: joining corners with straight lines."}],
   "miscons": [
    {"who": "Zara", "task": "Sketch the displacement-time graph for walking round a square of side 10 m at 1 m/s.",
     "lines": ["10 s: 10 m, 20 s: about 14 m, 30 s: 10 m, 40 s: 0", "join each corner with a straight line", "so the graph is four straight sections"], "wrong": 1,
     "why": "On the second and third sides the walker is not heading straight away from (or back to) the start, so the displacement doesn't change at a steady rate. Those sections are curves.",
     "fix": ["10 s: 10 m, 20 s: about 14 m, 30 s: 10 m, 40 s: 0", "first and last sides: straight; middle sides: curves", "straight up, curve up, curve down, straight down"],
     "notes": "Ask: 5 seconds along the second side, is the walker 2.5 m further away? Measure on a drawing."}],
   "activity": {"title": "Sketch displacement for journeys round shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Kai walks round a square with sides of 10 m at 1 m/s, starting at a corner. How far is he from the start after 10 seconds?", "a": "10 m"},
       {"q": "Kai walks round a square with sides of 10 m at 1 m/s. After how many seconds is he back at the start?", "a": "40 seconds"},
       {"q": "Look at the graph. What is the greatest displacement?", "a": "10 m"}],
     "yellow": [
       {"q": "Mia walks round a 6 m by 8 m rectangle at 1 m/s, along a 6 m side first. The diagonal is 10 m. What is her displacement after 6 s, 14 s and 20 s?", "a": "6 m, 10 m, 8 m"},
       {"q": "Ben walks round an equilateral triangle with sides of 12 m at 2 m/s, starting at a corner. What is his displacement after 6 seconds? After how many seconds is he back at the start?", "a": "12 m; 18 seconds"},
       {"q": "Ana runs once round a circular track with a diameter of 50 m. Where is she furthest from the start, and what is her displacement there?", "a": "Halfway round: 50 m"}],
     "red": [
       {"q": "Sam walks round a square with sides of 10 m at 2 m/s, starting at a corner. At what two times is he exactly 10 m from the start?", "a": "5 s and 15 s"},
       {"q": "A runner goes round a 30 m by 40 m field at 5 m/s, along a 30 m side first. The diagonal is 50 m. When is her displacement 50 m? What is her distance travelled then?", "a": "14 s; 70 m"},
       {"q": "A displacement-time graph for a walk at 1 m/s goes straight up to 8 m at 8 s, curves up to 10 m at 14 s, curves down to 6 m at 22 s, then straight down to 0 at 28 s. What shape was walked?", "a": "An 8 m by 6 m rectangle, 8 m side first"}]},
    "graph": {"tier": "green", **REG}},
   "hinge": {"q": "Walking round a square at a steady speed, what does the displacement graph do along the second side?", "opts": ["Curves upwards, getting steeper", "Goes up in a straight line", "Stays flat", "Goes down"], "ans": "A", "fs": "26",
    "why": ["✓ Still getting further away, but not straight away from the start", "Only the first side is straight away from the start", "The distance from the start is still changing", "Not until the third side"], "notes": "B: straight lines between corners."}},
  {"short": "Distance or displacement?", "title": "Compare distance-time and displacement-time graphs", "los": "Objective 2", "sectionAnim": "both",
   "concept": {"title": "Two graphs of the same walk",
    "points": ["Distance travelled adds up all the walking, so the distance-time graph never goes down. At a steady speed it is a straight line.",
               "Displacement is how far from the start, so its graph can go up and down, and ends at 0 back at the start.",
               "The two match while walking straight away from the start, then they split apart."],
    "key": "Distance-time: always up. Displacement-time: up and down, back to 0.",
    "graph": BOTH,
    "notes": "Ask: which line is which? Where do they split apart, and why?"},
   "pairs": [
    {"change": "the rectangle at 2 m/s.",
     "method": {"title": "Draw both", "steps": [["Distance-time: a straight line to the perimeter.", "40 m at 40 s"], ["Displacement-time: corner by corner.", "10, about 14, 10, 0"], ["Put them on the same axes.", "they match for the first 10 s, then split"]]},
     "ido": {"q": "Kai walks round a square of side 10 m at 1 m/s. Draw the distance-time and displacement-time graphs on the same axes.", "steps": ["Distance: (0, 0) to (40, 40)", "Displacement: up to 10, about 14, 10, then 0", "Same for the first side"], "graph": rl([0, 40, 5], [0, 40, 5], DX, "Metres", xl=10, yl=10)},
     "wedo": {"q": "Mia walks round a 6 m by 8 m rectangle at 2 m/s, along a 6 m side first. The diagonal is 10 m. Find when she reaches each corner, and her distance travelled and displacement there.", "steps": ["3 s: 6 m and 6 m", "7 s: 14 m and 10 m", "10 s: 20 m and 8 m; 14 s: 28 m and 0 m"], "graph": rl([0, 14, 1], [0, 30, 2], DX, "Metres", xl=2, yl=4)}},
    {"change": "a later time.",
     "method": {"title": "Read both at a time", "steps": [["Distance travelled: speed × time.", "14 × 1 = 14 m"], ["Where is the walker?", "at the opposite corner"], ["Displacement: straight line to the start.", "the diagonal: 10 m"]]},
     "ido": {"q": "Mia walks round the 6 m by 8 m rectangle at 1 m/s. After 14 seconds, what is her distance travelled and her displacement?", "steps": ["14 m", "At the opposite corner", "10 m"], "graph": BOTH},
     "wedo": {"q": "Mia walks round the 6 m by 8 m rectangle at 1 m/s. After 20 seconds, what is her distance travelled and her displacement?", "steps": ["20 m", "At the third corner", "8 m"], "graph": BOTH}},
    {"change": "a faster walker.",
     "method": {"title": "Speed from the distance-time graph", "steps": [["Read the end of the distance-time line.", "(28, 28)"], ["Gradient = distance ÷ time.", "28 ÷ 28 = 1 m/s"], ["The displacement graph can't give the speed like this.", "it goes up and down"]]},
     "ido": {"q": "Mia's distance-time graph goes from (0, 0) to (28, 28), in seconds and metres. What is her speed?", "steps": ["28 m in 28 seconds", "1 m/s", "Use the distance-time graph for speed"], "graph": BOTH},
     "wedo": {"q": "Kai walks round a square of side 10 m in 20 seconds. What is his speed? What is his displacement at the end?", "steps": ["Perimeter 40 m", "40 ÷ 20 = 2 m/s", "Displacement at the end: 0"]}}],
   "cloze": {"text": "A distance-time graph never goes {down}, because the distance travelled keeps adding up. A displacement-time graph ends at {0} when the walker is back at the start. The two graphs are the same while walking {straight} away from the start. The {gradient} of the distance-time graph is the speed.",
             "extra": ["up", "curve", "perimeter"]},
   "mcqs": [
    {"q": "Kai walks once round a square of side 10 m at 1 m/s. After 40 seconds, which is true?", "opts": ["Distance 40 m, displacement 0 m", "Distance 0 m, displacement 40 m", "Distance 40 m, displacement 40 m", "Distance 10 m, displacement 0 m"], "ans": "A",
     "why": ["✓ He walked the perimeter and is back at the start", "The other way round", "He's back at the start, so not 40 m away", "He walked all four sides"], "notes": "B: swapping the words."},
    {"q": "Which graph for a walk round a field could go down?", "opts": ["Displacement-time", "Distance-time", "Both", "Neither"], "ans": "A",
     "why": ["✓ The walker can get closer to the start", "Distance travelled only adds up", "Distance-time never goes down", "Displacement can go down"], "notes": "Link to the meaning of each word."}],
   "miscons": [
    {"who": "Leo", "task": "Sketch the distance-time graph for walking once round a square of side 10 m at 1 m/s.",
     "lines": ["the walker goes out and comes back to the start", "so the graph goes up to about 14 m, then down to 0", "it ends at (40, 0)"], "wrong": 1,
     "why": "Leo drew the displacement-time graph. Distance travelled keeps adding up: after 40 seconds the walker has walked 40 m.",
     "fix": ["the walker walks 1 m every second", "the distance-time graph is a straight line going up", "it ends at (40, 40)"],
     "notes": "Ask: after 30 seconds, how many metres have been walked?"}],
   "activity": {"title": "Compare distance-time and displacement-time graphs", "mins": 7,
    "tiers": {"green": [
       {"q": "Kai walks round a square with sides of 10 m at 1 m/s. What is his distance travelled after 25 seconds?", "a": "25 m"},
       {"q": "Kai walks once round the square of side 10 m at 1 m/s. After 40 seconds, what is his distance travelled? What is his displacement?", "a": "40 m; 0 m"},
       {"q": "Look at the graph. Which line is the distance-time graph: A or B?", "a": "A: it never goes down"}],
     "yellow": [
       {"q": "Mia walks round a 6 m by 8 m rectangle at 2 m/s. What is the perimeter? How many seconds does one lap take?", "a": "28 m; 14 seconds"},
       {"q": "Mia walks round the 6 m by 8 m rectangle at 1 m/s, along a 6 m side first. The diagonal is 10 m. After 14 seconds, what is her distance travelled and her displacement?", "a": "14 m; 10 m"},
       {"q": "The distance-time graph of a walk round a field goes from (0, 0) to (50, 200), in seconds and metres. What is the speed?", "a": "200 ÷ 50 = 4 m/s"}],
     "red": [
       {"q": "Sam walks round a square with sides of 20 m at 4 m/s, starting at a corner. After 15 seconds, what is his distance travelled and his displacement?", "a": "60 m; 20 m (at the third corner)"},
       {"q": "A runner goes round a 30 m by 40 m field at 5 m/s, along a 30 m side first. The diagonal is 50 m. After 14 seconds, how much bigger is her distance travelled than her displacement?", "a": "70 − 50 = 20 m"},
       {"q": "A runner does 2 laps of a 400 m track in 160 seconds, finishing where she started. What is her average speed? What is her displacement at the end?", "a": "800 ÷ 160 = 5 m/s; 0 m"}]},
    "graph": {"tier": "green", **BOTH}},
   "problem": {"title": "Round the field",
    "context": "Ella runs round a rectangular field 60 m by 80 m at 5 m/s, starting at a corner and running along a 60 m side first. The diagonal of the field is 100 m.",
    "question": "(a) After how many seconds is Ella furthest from the start? (b) What is her displacement then? (c) What is her distance travelled then?",
    "think": ["Where on the field is she furthest from the start?", "How far does she run to get there? How long does that take?", "Displacement is a straight line; distance is the path she ran."],
    "graph": rl([0, 10, 1], [0, 10, 1], "Time", DY, sketch=True),
    "answer": ["(a) The opposite corner: 60 + 80 = 140 m, at 140 ÷ 5 = 28 seconds.", "(b) 100 m: the diagonal.", "(c) 140 m."],
    "notes": "Ask them to sketch both graphs on the axes: where do they split?"},
   "hinge": {"q": "Kai walks once round a square of side 10 m at 1 m/s. Which graph ends at (40, 0)?", "opts": ["Displacement-time", "Distance-time", "Both", "Neither"], "ans": "A", "fs": "28",
    "why": ["✓ He's back at the start", "Distance-time ends at (40, 40)", "Only displacement returns to 0", "Displacement does"], "notes": "B or C: mixing up the two graphs."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: line B is the displacement. What is the greatest displacement?", "10 m"],
             ["LO1", "Graph 1: at what time is the walker furthest from the start?", "14 seconds"],
             ["LO2", "Graph 1: what is the distance travelled after 28 seconds?", "28 m"],
             ["LO2", "Graph 1: what is the displacement after 28 seconds?", "0 m"],
             ["LO2", "Graph 1: what is the walker's speed?", "28 ÷ 28 = 1 m/s"]],
  "silver": [["LO1", "Graph 1: what is the displacement after 6 seconds and after 20 seconds?", "6 m and 8 m"],
             ["LO2", "Graph 1: for how long are the two graphs the same? Why?", "The first 6 s: walking straight away from the start"],
             ["LO1", "Sketch the displacement-time graph for a walk round a square of side 5 m at 1 m/s.", "Straight to 5 at 5 s, curve up to about 7 at 10 s, down to 5 at 15 s, straight to 0 at 20 s"],
             ["LO2", "A walker goes round a 6 m by 8 m rectangle at 2 m/s. Where are the walker's two graphs after 7 seconds?", "Distance 14 m, displacement 10 m"],
             ["LO2", "Explain why the distance-time graph is a straight line here.", "The speed is steady, so the same distance is added every second"]],
  "gold": [["LO1", "Sketch the displacement-time graph for once round a circle at a steady speed. Where is it steepest?", "An arch; steepest at the start and end"],
           ["LO1", "Graph 1: the walker went the other way round (8 m side first). Sketch the new displacement graph.", "Straight to 8 at 8 s, up to 10 at 14 s, down to 6 at 22 s, straight to 0 at 28 s"],
           ["LO2", "A runner does 3 laps of a 300 m track in 180 seconds. Give her average speed, and her displacement at the end.", "5 m/s; 0 m"],
           ["LO2", "Can a displacement-time graph ever be above the distance-time graph for the same walk? Explain.", "No: the straight line back is never longer than the path walked"],
           ["LO1", "A walk round a shape gives a displacement graph that is straight up, then flat, then straight down. Is that possible? Explain.", "Yes: walking round a circular arc centred on the start keeps the same distance"]]},
 "exitA": [{"q": "Kai walks round a square of side 10 m at 1 m/s. What is his displacement after 30 seconds?", "a": "10 m"},
           {"q": "Kai walks once round the square at 1 m/s. What is his distance travelled after 40 seconds?", "a": "40 m"}],
 "exitB": [{"q": "Mia walks round a square of side 8 m at 1 m/s. What is her displacement after 24 seconds?", "a": "8 m"},
           {"q": "Mia walks once round the square at 1 m/s. What is her distance travelled after 32 seconds?", "a": "32 m"}],
 "plenary": {"q": "Two graphs of the same walk round a field: one ends at 0, one ends at the perimeter. Which is which, and why?",
   "follow": "End of Unit 7. Next: the unit test.",
   "graph": BOTH,
   "notes": "Displacement ends at 0 (back at the start); distance travelled ends at the perimeter."},
}
save(Ld, "u7-l8")
