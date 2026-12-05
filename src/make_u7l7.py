# Builds u7-l7.json: Year 8 Unit 7 Lesson 7, Displacement-time graphs (1)
import sys; sys.path.insert(0, "/home/claude/web/u7lib")
from common import *
from kw import KW

YT = "Distance from home (km)"
def DG(pts, xr, yr, dots=True, xl=1, yl=None, labels=True):
    tops = [i for i, (x, y) in enumerate(pts) if y > 0]
    ds = [D(x, y, f"({x}, {y})" if (labels and y > 0) else None, dx=(-1.8 if i == tops[0] else 1.8)) for i, (x, y) in enumerate(pts) if i > 0] if dots else []
    return rl(xr, yr, "Time (hours)", YT, lines=[L(pts)], dots=ds, xl=xl, yl=yl)
TRIP = DG([(0, 0), (2, 30), (3, 30), (5, 0)], [0, 6, 0.5], [0, 40, 5], yl=10)
TRIP2 = DG([(0, 0), (1, 12), (1.5, 12), (3.5, 0)], [0, 4, 0.5], [0, 14, 1], yl=2)
TRIP3 = DG([(0, 0), (1, 20), (3, 20), (4, 0)], [0, 5, 0.5], [0, 25, 5])
G_AB = DG([(0, 0), (2, 30), (3, 30), (4, 0)], [0, 5, 0.5], [0, 40, 5], yl=10)
G1 = DG([(0, 0), (1, 20), (2, 20), (3, 30), (5, 0)], [0, 6, 0.5], [0, 40, 5], yl=10)

Ld = {
 "id": "U7-L7", "unit": "Year 8 · Real-life graphs", "title": "Displacement-time graphs (1)",
 "objectives": [
  {"n": "1", "short": "There and back", "head": "Draw and read there-and-back graphs",
   "text": "I can draw and read displacement-time graphs for journeys that go out and come back.",
   "pos": "Be able to represent and interpret journeys that return to the start on a displacement-time graph", "cycle": "Part 1"},
  {"n": "2", "short": "Describe and calculate", "head": "Describe journeys and calculate speeds",
   "text": "I can describe a there-and-back journey and calculate the speed going out, coming back, and on average.",
   "pos": "Be able to describe journeys from displacement-time graphs, including the speed of the return journey and average speed", "cycle": "Part 2"}],
 "timing": TIMING("draw and read there-and-back graphs", "describe journeys and calculate speeds"), "pace": PACE,
 "resources": "Exit ticket B slips. Rulers.",
 "prereq": [
  {"title": "Speed from a section", "remind": "Change in distance ÷ change in time.", "eg": "(1, 20) to (3, 60): 40 ÷ 2 = 20 km/h"},
  {"title": "Negative gradients", "remind": "A line going down has a negative gradient.", "eg": "(3, 30) to (5, 0): −30 ÷ 2 = −15"},
  {"title": "Average speed", "remind": "Total distance ÷ total time.", "eg": "60 km in 4 hours: 15 km/h"}],
 "explore": {"title": "there and back",
  "intro": "Set the speed out, how long to go for, a stop, and the speed home. Watch the graph come back down to the time axis when the traveller gets home.",
  "prompts": ["What does the graph look like on the way home? Why does it go down?",
              "Make the journey home faster. What changes on the graph?",
              "Where on the graph is the traveller back home?",
              "The traveller ends where they started. Why is the average speed not 0?"]},
 "keywords": [KW["displacement"], KW["displacement-time graph"], KW["return journey"], KW["distance travelled"]],
 "doNow": [
  {"tag": "YESTERDAY · U7 L6 Distance-time graphs", "q": "A cyclist rides 45 km in 3 hours, including a stop. What is her average speed?", "a": "45 ÷ 3 = 15 km/h"},
  {"tag": "LAST WEEK · U7 L3 Piecewise relationships (2)", "q": "A section goes from (2, 60) to (6, 20). What is its rate?", "a": "−40 ÷ 4 = −10"},
  {"tag": "LAST MONTH · U5 L3 Rounding to decimal places", "q": "Round 3.476 to 1 decimal place.", "a": "3.5"},
  {"tag": "LAST YEAR · Y7 U7 L7 Alternate angles", "q": "Two parallel lines are crossed by a straight line. One angle is 68°. Find the angle alternate to it, and the angle next to that on the straight line.", "a": "68° (alternate) and 180 − 68 = 112°"}],
 "work": {"dn1": True, "dn3": True},
 "cycles": [
  {"short": "There and back", "title": "Draw and read there-and-back graphs", "los": "Objective 1", "sectionAnim": "back",
   "concept": {"title": "Going out and coming back",
    "points": ["A displacement-time graph shows how far the traveller is from the start at each time.",
               "Going away: the graph goes up. Stopped: flat. Coming back: the graph goes down.",
               "Back at the start, the displacement is 0: the graph meets the time axis."],
    "key": "Up = going away. Flat = stopped. Down = coming back. On the time axis = home.",
    "graph": TRIP,
    "notes": "Ask: is the traveller slowing down between 3 and 5 hours? (No: they're coming back at a steady speed.)"},
   "pairs": [
    {"change": "a shorter trip with a half-hour stop.",
     "method": {"title": "Read a there-and-back graph", "steps": [["Highest point: the furthest from home.", "30 km"], ["Flat part: stopped. How long?", "2 to 3 hours: 1 hour"], ["Where it meets the time axis: home.", "back at 5 hours"]]},
     "ido": {"q": "The graph shows a journey. (a) How far from home is the furthest point? (b) How long is the stop? (c) When does the traveller get home?", "steps": ["(a) 30 km", "(b) 1 hour", "(c) after 5 hours"], "graph": TRIP},
     "wedo": {"q": "A journey goes (0, 0) → (1, 12) → (1.5, 12) → (3.5, 0), in hours and km. (a) Furthest point? (b) Stop? (c) Home?", "steps": ["(a) 12 km", "(b) 30 minutes", "(c) after 3.5 hours"], "graph": TRIP2}},
    {"change": "a bike instead of walking.",
     "method": {"title": "Draw from a story", "steps": [["Out: speed × time.", "5 × 2 = 10 km: (2, 10)"], ["Stop: same displacement.", "(3, 10)"], ["Back: time = distance ÷ speed, down to 0.", "10 ÷ 4 = 2.5 hours: (5.5, 0)"]]},
     "ido": {"q": "Ana walks at 5 km/h for 2 hours, rests for 1 hour, then walks home at 4 km/h. Draw the displacement-time graph.", "steps": ["(2, 10)", "(3, 10)", "10 ÷ 4 = 2.5 hours: (5.5, 0)"], "graph": rl([0, 6, 0.5], [0, 12, 1], "Time (hours)", YT, xl=1, yl=2)},
     "wedo": {"q": "Ben cycles at 15 km/h for 2 hours, stops for 30 minutes, then cycles home at 20 km/h. Draw the displacement-time graph.", "steps": ["(2, 30)", "(2.5, 30)", "30 ÷ 20 = 1.5 hours: (4, 0)"], "graph": rl([0, 5, 0.5], [0, 35, 5], "Time (hours)", YT, xl=1, yl=10)}},
    {"change": "the shorter trip from before.",
     "method": {"title": "Where at a given time?", "steps": [["Find the section that time is in.", "4 hours: on the way back"], ["How far through the section?", "halfway through 3 to 5 hours"], ["Work out or read the displacement.", "halfway down from 30: 15 km"]]},
     "ido": {"q": "Use the graph (0, 0) → (2, 30) → (3, 30) → (5, 0). How far from home is the traveller after 4 hours?", "steps": ["On the way back", "Halfway through that section", "15 km from home"], "graph": TRIP},
     "wedo": {"q": "Use the graph (0, 0) → (1, 12) → (1.5, 12) → (3.5, 0). How far from home is the traveller after 2.5 hours?", "steps": ["On the way back", "Halfway through 1.5 to 3.5 hours", "6 km from home"], "graph": TRIP2}}],
   "cloze": {"text": "On a displacement-time graph, a section going {up} means moving away from the start. A {flat} section means stopped. A section going {down} means coming back. When the graph meets the {time} axis, the traveller is back at the start.",
             "extra": ["distance", "steeper", "origin"]},
   "mcqs": [
    {"q": "A displacement-time graph goes down in a straight line. What is happening?", "opts": ["Coming back at a steady speed", "Slowing down", "Going downhill", "Stopped"], "ans": "A",
     "why": ["✓ Getting closer to the start", "Slowing down would be a curve getting flatter", "The graph isn't a picture of the hill", "Stopped is flat"], "notes": "B and C: reading the graph as a picture."},
    {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). When is the traveller back home?", "opts": ["After 5 hours", "After 2 hours", "After 3 hours", "Never"], "ans": "A",
     "why": ["✓ Displacement 0 at (5, 0)", "That's the furthest point", "That's when they set off back", "They return at (5, 0)"], "notes": "Check they link (x, 0) with home."}],
   "miscons": [
    {"who": "Mia", "task": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). Describe the part from 3 to 5 hours.",
     "lines": ["the graph goes down from 3 to 5 hours", "so the traveller slowed down", "until they stopped at 5 hours"], "wrong": 1,
     "why": "Going down on a displacement-time graph means getting closer to home, not slowing down. The line is straight, so the speed is steady: 30 km in 2 hours.",
     "fix": ["the graph goes down from 3 to 5 hours", "so the traveller is coming back towards home", "at a steady 15 km/h, reaching home at 5 hours"],
     "notes": "Ask: what does the height of the graph tell you? What would slowing down look like?"}],
   "activity": {"title": "Draw and read there-and-back graphs", "mins": 7,
    "tiers": {"green": [
       {"q": "Look at the graph. How far from home is the furthest point?", "a": "30 km"},
       {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0), in hours and km. How many hours is the traveller stopped?", "a": "1 hour"},
       {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0), in hours and km. After how many hours is the traveller back home?", "a": "5 hours"}],
     "yellow": [
       {"q": "Ana walks at 5 km/h for 2 hours, rests for 1 hour, then walks home at 4 km/h. The corners of the graph are (2, ?), (3, ?) and (?, 0). Find the missing numbers.", "a": "(2, 10), (3, 10), (5.5, 0)"},
       {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0), in hours and km. How far from home is the traveller after 4 hours?", "a": "15 km"},
       {"q": "A journey goes (0, 0) → (1, 12) → (1.5, 12) → (3.5, 0), in hours and km. At what two times is the traveller 6 km from home?", "a": "0.5 hours and 2.5 hours"}],
     "red": [
       {"q": "A ferry sails 24 km out at 16 km/h, waits 30 minutes, then sails back at 12 km/h. How many hours after leaving does it get back?", "a": "1.5 + 0.5 + 2 = 4 hours"},
       {"q": "Zara walks out at 6 km/h and straight back at 4 km/h. The whole walk takes 5 hours. How far out did she walk?", "a": "d/6 + d/4 = 5, so 5d/12 = 5: 12 km"},
       {"q": "A journey goes (0, 0) → (2, 40) → (3, 40) → (5, 0), in hours and km. Between which two times is the traveller more than 20 km from home?", "a": "Between 1 hour and 4 hours"}]},
    "graph": {"tier": "green", **TRIP}},
   "hinge": {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). Where is the traveller after 4 hours?", "opts": ["15 km from home, coming back", "30 km from home", "15 km from home, going out", "At home"], "ans": "A", "fs": "26",
    "why": ["✓ Halfway down the return section", "That's from 2 to 3 hours", "At 4 hours they're on the way back", "Home is at 5 hours"], "notes": "C: right distance, wrong direction."}},
  {"short": "Describe and calculate", "title": "Describe journeys and calculate speeds", "los": "Objective 2", "sectionAnim": "speeds",
   "concept": {"title": "Speeds out and back",
    "points": ["Speed = distance ÷ time, on the way out and on the way back.",
               "On the way back the gradient is negative: the minus sign shows the direction. The speed itself is positive.",
               "Distance travelled adds the way out and the way back. Average speed = distance travelled ÷ total time."],
    "key": "Speed back = distance ÷ time (gradient negative). Average speed = total distance travelled ÷ total time.",
    "graph": G_AB,
    "notes": "Ask: the gradient back is −30. What is the speed? Why is the average speed not 0?"},
   "pairs": [
    {"change": "a slower return.",
     "method": {"title": "Speed out and back", "steps": [["Out: distance ÷ time.", "30 ÷ 2 = 15 km/h"], ["Back: distance ÷ time.", "30 ÷ 2 = 15 km/h"], ["The gradient back is −15: the minus means towards home.", "speed 15 km/h"]]},
     "ido": {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). Find the speed out and the speed back.", "steps": ["15 km/h", "15 km/h", "Gradient back: −15"], "graph": TRIP},
     "wedo": {"q": "A journey goes (0, 0) → (1, 12) → (1.5, 12) → (3.5, 0). Find the speed out and the speed back.", "steps": ["12 km/h", "12 ÷ 2 = 6 km/h", "Gradient back: −6"], "graph": TRIP2}},
    {"change": "a two-hour stop.",
     "method": {"title": "Describe the journey", "steps": [["Out: how far, how fast, how long.", "30 km at 15 km/h, 2 hours"], ["The stop.", "1 hour"], ["Back: how fast, when home.", "15 km/h, home at 5 hours"]]},
     "ido": {"q": "Describe the journey (0, 0) → (2, 30) → (3, 30) → (5, 0) in words.", "steps": ["Leaves home, 15 km/h for 2 hours to 30 km away", "Stops for 1 hour", "Comes back at 15 km/h, home after 5 hours"], "graph": TRIP},
     "wedo": {"q": "Describe the journey (0, 0) → (1, 20) → (3, 20) → (4, 0) in words.", "steps": ["20 km/h for 1 hour, to 20 km away", "Stops for 2 hours", "Back at 20 km/h, home after 4 hours"], "graph": TRIP3}},
    {"change": "a different trip.",
     "method": {"title": "Distance travelled and average speed", "steps": [["Distance travelled: out + back.", "30 + 30 = 60 km"], ["Displacement at the end.", "0: back home"], ["Average speed: distance travelled ÷ total time.", "60 ÷ 5 = 12 km/h"]]},
     "ido": {"q": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). Find the distance travelled, the displacement at the end, and the average speed.", "steps": ["60 km", "0 km", "60 ÷ 5 = 12 km/h"], "graph": TRIP},
     "wedo": {"q": "A journey goes (0, 0) → (1, 20) → (3, 20) → (4, 0). Find the distance travelled and the average speed.", "steps": ["40 km", "40 ÷ 4 = 10 km/h"], "graph": TRIP3}}],
   "cloze": {"text": "On the way back, the {gradient} is negative but the speed is positive. The distance {travelled} includes the way out and the way back. At the end of a round trip the {displacement} is 0. Average speed = distance travelled ÷ total {time}.",
             "extra": ["intercept", "distance", "speed"]},
   "mcqs": [
    {"q": "A section goes from (3, 30) to (5, 0), in hours and km. What is the speed?", "opts": ["15 km/h", "−15 km/h", "6 km/h", "30 km/h"], "ans": "A",
     "why": ["✓ 30 km in 2 hours", "That's the gradient; speed has no direction", "That's 30 ÷ 5", "That's the distance only"], "notes": "B: giving the gradient as the speed. Accept, then refine."},
    {"q": "Kai walks 8 km out and comes home. The whole trip takes 4 hours. What is his average speed?", "opts": ["4 km/h", "0 km/h", "2 km/h", "8 km/h"], "ans": "A",
     "why": ["✓ 16 km travelled in 4 hours", "That uses the displacement, not the distance travelled", "That's 8 ÷ 4: only the way out", "That's the one-way distance"], "notes": "C: forgetting the way back."}],
   "miscons": [
    {"who": "Leo", "task": "A journey goes (0, 0) → (2, 30) → (3, 30) → (5, 0). Find the average speed.",
     "lines": ["at the end the displacement is 0", "average speed = 0 ÷ 5", "average speed = 0 km/h"], "wrong": 1,
     "why": "Average speed uses the distance travelled, not the displacement. The traveller went 30 km out and 30 km back.",
     "fix": ["distance travelled = 30 + 30 = 60 km", "average speed = 60 ÷ 5", "average speed = 12 km/h"],
     "notes": "Ask: did the traveller really not move?"}],
   "activity": {"title": "Describe journeys and calculate speeds", "mins": 7,
    "tiers": {"green": [
       {"q": "Look at the graph. What is the speed on the way back, in km/h?", "a": "30 km in 1 hour: 30 km/h"},
       {"q": "A walk goes 6 km out and 6 km back to the start. What is the distance travelled? What is the displacement at the end?", "a": "12 km, 0 km"},
       {"q": "A round trip covers 40 km in 4 hours altogether. What is the average speed?", "a": "10 km/h"}],
     "yellow": [
       {"q": "A journey goes (0, 0) → (1, 12) → (1.5, 12) → (3.5, 0), in hours and km. Find the speed out and the speed back.", "a": "12 km/h and 6 km/h"},
       {"q": "A journey goes (0, 0) → (1, 20) → (3, 20) → (4, 0), in hours and km. Find the distance travelled and the average speed.", "a": "40 km, 10 km/h"},
       {"q": "A car drives 60 km to a beach in 1.5 hours, stays 3 hours, then drives back in 1 hour. Find its speed there and its speed back.", "a": "40 km/h and 60 km/h"}],
     "red": [
       {"q": "A runner runs out at 12 km/h for 1 hour, then straight back at 6 km/h. How long does the whole run take? What is the average speed?", "a": "1 + 2 = 3 hours: 24 ÷ 3 = 8 km/h"},
       {"q": "A bus goes 60 km out at 30 km/h and back the same way at 60 km/h. What is its average speed for the round trip?", "a": "2 + 1 = 3 hours: 120 ÷ 3 = 40 km/h"},
       {"q": "A walker walks 6 km out at 6 km/h and back the same way. Her average speed for the whole walk is 4 km/h. How many hours did the walk back take?", "a": "12 ÷ 4 = 3 hours in all, 1 out: 2 hours"}]},
    "graph": {"tier": "green", **G_AB}},
   "problem": {"title": "The delivery van",
    "context": "A delivery van leaves the depot, makes a delivery and comes back. The graph shows its journey.",
    "question": "(a) What is its speed on the way back? (b) What is its average speed for the whole trip?",
    "think": ["How far does it come back, and how long does that take?", "What is the distance travelled for the whole trip?", "Average speed = distance travelled ÷ total time."],
    "graph": DG([(0, 0), (1.5, 60), (2, 60), (3, 0)], [0, 3.5, 0.5], [0, 70, 10], yl=10),
    "answer": ["(a) 60 km in 1 hour: 60 km/h.", "(b) 120 km travelled in 3 hours: 40 km/h."],
    "notes": "Some will give 0 for (b), using displacement. Ask: how far did the van actually drive?"},
   "hinge": {"q": "Kai walks 8 km out and comes home. The whole trip takes 4 hours. What is his average speed?", "opts": ["4 km/h", "0 km/h", "2 km/h", "8 km/h"], "ans": "A", "fs": "28",
    "why": ["✓ 16 km ÷ 4 hours", "That uses displacement", "That's only the way out", "That's the distance out"], "notes": "B and C are both common."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: how far from home is the furthest point?", "30 km"],
             ["LO1", "Graph 1: how many stops are there, and how long is each?", "One, 1 hour (from 1 to 2 hours)"],
             ["LO1", "Graph 1: when is the traveller back home?", "After 5 hours"],
             ["LO2", "Graph 1: what is the speed in the first hour?", "20 km/h"],
             ["LO2", "Graph 1: what is the speed on the way back?", "30 ÷ 2 = 15 km/h"]],
  "silver": [["LO1", "Graph 1: how far from home is the traveller after 4 hours?", "15 km"],
             ["LO2", "Graph 1: what is the distance travelled?", "60 km"],
             ["LO2", "Graph 1: what is the average speed for the whole journey?", "60 ÷ 5 = 12 km/h"],
             ["LO1", "Draw the graph: 8 km/h for 1.5 hours, a 30-minute stop, then home at 6 km/h.", "(1.5, 12), (2, 12), (4, 0)"],
             ["LO2", "Describe Graph 1 in words.", "20 km/h for 1 h, stop 1 h, 10 km/h for 1 h, then back at 15 km/h, home at 5 h"]],
  "gold": [["LO1", "Graph 1: at what times is the traveller 15 km from home?", "0.75 hours and 4 hours"],
           ["LO2", "Graph 1: how fast would the return need to be to get home after 4 hours instead?", "30 km in 1 hour: 30 km/h"],
           ["LO2", "A cyclist goes out at 20 km/h and back at 30 km/h. Show the average speed is 24 km/h, whatever the distance.", "e.g. 60 km each way: 3 + 2 = 5 h, 120 ÷ 5 = 24"],
           ["LO1", "Sketch a displacement-time graph for a dog that runs to a ball, stops, and runs back faster.", "Up, flat, then down more steeply to 0"],
           ["LO2", "Why can the average speed of a round trip never be 0, even though the displacement is 0?", "Average speed uses distance travelled, which is always positive"]]},
 "exitA": [{"q": "A section goes from (2, 40) to (4, 0), in hours and km. What is the speed on the way back?", "a": "20 km/h"},
           {"q": "Kai walks 5 km out and 5 km back in 2 hours. What is his average speed?", "a": "5 km/h"}],
 "exitB": [{"q": "A section goes from (3, 30) to (6, 0), in hours and km. What is the speed on the way back?", "a": "10 km/h"},
           {"q": "Mia walks 8 km out and 8 km back in 4 hours. What is her average speed?", "a": "4 km/h"}],
 "plenary": {"q": "On a displacement-time graph, what does a section going down mean? How is that different from a distance-time graph?",
   "follow": "Next lesson: journeys around shapes, where displacement can go up and down without coming straight back.",
   "graph": TRIP,
   "notes": "Down = coming back towards the start. A distance-time graph never goes down, because distance travelled only increases."},
}
save(Ld, "u7-l7")
