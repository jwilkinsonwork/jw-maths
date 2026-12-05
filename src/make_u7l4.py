# Builds u7-l4.json: Year 8 Unit 7 Lesson 4, Sketching
import sys; sys.path.insert(0, "/home/claude/web/u7lib")
from common import *
from kw import KW

def up_flat(T, H, n=12, x0=0, y0=0):   # rising, getting flatter
    return [(x0 + T * i / n, round(y0 + H * (1 - (1 - i / n) ** 2), 3)) for i in range(n + 1)]
def up_steep(T, H, n=12, x0=0, y0=0):  # rising, getting steeper
    return [(x0 + T * i / n, round(y0 + H * (i / n) ** 2, 3)) for i in range(n + 1)]
def down_flat(T, H, base, n=12, x0=0):  # falling, getting flatter (cooling)
    return [(x0 + T * i / n, round(base + H * (1 - i / n) ** 2, 3)) for i in range(n + 1)]
def thru(pts, n=6):                     # a smooth-looking curve through given points (for reading values)
    return [list(p) for p in pts]
SK = lambda xt, yt, **k: rl([0, 10, 1], [0, 10, 1], xt, yt, sketch=True, **k)
VASE = rl([0, 16, 1], [0, 24, 4], "Time (seconds)", "Height (cm)", curves=[{"pts": [[0, 0], [2, 7], [4, 12], [7, 16], [10, 18.6], [13, 19.6], [16, 20]], "color": "accent3"}], dots=[D(4, 12, "(4, 12)", dx=-1.6), D(10, 18.6, "(10, 18)", dx=0.8, dy=2.4)], xl=2)
G1 = rl([0, 16, 1], [0, 24, 4], "Time (seconds)", "Height (cm)", curves=[{"pts": [[0, 0], [2, 7], [4, 12], [7, 16], [10, 18], [13, 19.4], [16, 20]], "color": "accent3"}], dots=[D(4, 12, "(4, 12)", dx=-1.6), D(10, 18, "(10, 18)", dx=0.8, dy=2.4), D(16, 20, "(16, 20)", dx=-1.6)], xl=2)
ABC = SK("Time", "Amount", lines=[L([(0, 0), (9, 9)], "accent1", "A", 8.2, 9.6)], curves=[{"pts": up_steep(9, 9), "color": "accent3", "label": "B", "lx": 9.4, "ly": 8.8}, {"pts": up_flat(9, 6), "color": "accent4", "label": "C", "lx": 9.4, "ly": 6.4}])

Ld = {
 "id": "U7-L4", "unit": "Year 8 · Real-life graphs", "title": "Sketching",
 "objectives": [
  {"n": "1", "short": "Curves and containers", "head": "Read curves as a changing rate",
   "text": "I can explain what a curved graph shows about a changing rate, and match containers to their graphs.",
   "pos": "Understand that a curved graph shows a rate that changes continuously; interpret the steepness of a curve as a rate in a context", "cycle": "Part 1"},
  {"n": "2", "short": "Sketch and explain", "head": "Sketch a graph from a description",
   "text": "I can sketch a graph from a description and describe what a graph shows.",
   "pos": "Be able to sketch graphs to represent situations and explain the features of the sketch in context", "cycle": "Part 2"}],
 "timing": TIMING("read curves as a changing rate", "sketch a graph from a description"), "pace": PACE,
 "resources": "Exit ticket B slips. Optional: a clear glass, a narrow vase and a jug of water for a quick demo.",
 "prereq": [
  {"title": "Rate from two points", "remind": "Change in y ÷ change in x.", "eg": "(0, 0) to (4, 12): 12 ÷ 4 = 3 cm per second"},
  {"title": "Steeper means faster", "remind": "A steeper line goes up more for each unit across.", "eg": "a rate of 5 is steeper than a rate of 2"},
  {"title": "Volume of a prism", "remind": "Area of the cross-section × height.", "eg": "20 cm² × 3 cm = 60 cm³"}],
 "explore": {"title": "the container filler",
  "intro": "Water pours in at the same rate all the time. Pick a container, then move the time on. Watch how fast the water level rises, and what shape the graph makes.",
  "prompts": ["Which containers give a straight line? Why?",
              "Where does the water rise fastest: in a narrow part or a wide part?",
              "Which container's graph gets flatter? Which one gets steeper?",
              "The two-cylinder containers: why does the graph have a corner?"]},
 "keywords": [KW["sketch"], KW["curve"], KW["steepness"], KW["constant rate"], KW["rate of change"]],
 "doNow": [
  {"tag": "YESTERDAY · U7 L3 Piecewise relationships (2)", "q": "A section goes from (2, 40) to (7, 10). What is its rate?", "a": "−30 ÷ 5 = −6"},
  {"tag": "LAST WEEK · U6 L4 Equal proportion", "q": "y is in direct proportion to x. When x = 4, y = 28. Find y when x = 9.", "a": "y = 7x, so y = 63"},
  {"tag": "LAST MONTH · U4 L12 Shared coordinates", "q": "Where do the lines y = 2x + 1 and y = 7 meet?", "a": "2x + 1 = 7, x = 3: (3, 7)"},
  {"tag": "LAST YEAR · Y7 U7 L4 Finding unknown angles", "q": "The angles in a triangle are 52°, 71° and x. Find x.", "a": "180 − 123 = 57°"}],
 "work": {"dn0": True, "dn2": True},
 "cycles": [
  {"short": "Curves and containers", "title": "Read curves as a changing rate", "los": "Objective 1", "sectionAnim": "vase",
   "concept": {"title": "When the rate keeps changing",
    "points": ["A straight line: the rate stays the same (a constant rate). A curve: the rate keeps changing.",
               "Where the curve is steeper, the change is faster. Where it is flatter, the change is slower.",
               "Water poured in steadily rises fast in a narrow part of a container and slowly in a wide part."],
    "key": "Narrow part: steep. Wide part: shallow. Same width all the way: straight line.",
    "graph": VASE,
    "notes": "Demo if you can: pour water steadily into a narrow vase and a wide bowl. Which level rises faster?"},
   "pairs": [
    {"change": "the narrow part on the bottom instead of the top.",
     "method": {"title": "Two cylinders", "steps": [["Each cylinder fills at a constant rate: a straight section.", "two straight sections"], ["The wide cylinder rises slowly: shallow.", "a gentle slope"], ["The narrow cylinder rises fast: steep.", "a steep slope, with a corner where they join"]]},
     "ido": {"q": "Water is poured steadily into a wide cylinder with a narrow cylinder on top. Sketch the graph of the water's height against time.", "steps": ["Wide part first: shallow straight line", "Narrow part next: steeper straight line", "A corner where the two parts join"], "graph": SK("Time", "Height")},
     "wedo": {"q": "Water is poured steadily into a narrow cylinder with a wide cylinder on top. Sketch the graph of the water's height against time.", "steps": ["Narrow part first: steep straight line", "Wide part next: shallower straight line", "A corner where they join"], "graph": SK("Time", "Height")}},
    {"change": "a flask that is wide at the bottom and narrow at the top.",
     "method": {"title": "Containers that slope", "steps": [["Is the container getting wider or narrower as it fills?", "getting wider"], ["Wider means the level rises more slowly.", "the rate keeps going down"], ["So the graph is a curve that gets flatter.", "steep at first, then flatter"]]},
     "ido": {"q": "Water is poured steadily into a cone with its point at the bottom. Sketch the graph of height against time.", "steps": ["Narrow at the bottom: rises fast", "Gets wider: rises more slowly", "A curve that gets flatter"], "graph": SK("Time", "Height")},
     "wedo": {"q": "Water is poured steadily into a flask that is wide at the bottom and narrow at the top. Sketch the graph of height against time.", "steps": ["Wide at the bottom: rises slowly", "Gets narrower: rises faster", "A curve that gets steeper"], "graph": SK("Time", "Height")}},
    {"change": "a curve that speeds up instead of slowing down.",
     "method": {"title": "Average rate from a curve", "steps": [["Pick two points on the curve.", "(0, 0) and (4, 12)"], ["Change in y ÷ change in x.", "12 ÷ 4 = 3 cm per second"], ["Compare with another pair of points.", "(4, 12) to (10, 18): 6 ÷ 6 = 1, so it's slowing down"]]},
     "ido": {"q": "A curve goes through (0, 0), (4, 12) and (10, 18). Find the average rate from 0 to 4 seconds and from 4 to 10 seconds. Is the water rising faster or slower?", "steps": ["12 ÷ 4 = 3 cm per second", "6 ÷ 6 = 1 cm per second", "Slower: the curve gets flatter"], "graph": VASE},
     "wedo": {"q": "A curve goes through (0, 0), (5, 5) and (8, 17). Find the average rate from 0 to 5 seconds and from 5 to 8 seconds. Is the water rising faster or slower?", "steps": ["5 ÷ 5 = 1 cm per second", "12 ÷ 3 = 4 cm per second", "Faster: the curve gets steeper"], "graph": rl([0, 10, 1], [0, 20, 2], "Time (seconds)", "Height (cm)", curves=[{"pts": [[0, 0], [2, 0.8], [5, 5], [7, 11.8], [8, 17]], "color": "accent3"}], dots=[D(5, 5, "(5, 5)", dx=1.6), D(8, 17, "(8, 17)", dx=-1.6)], yl=4)}}],
   "cloze": {"text": "A straight line shows a {constant} rate. A {curve} shows a rate that keeps changing. Water rises faster in a {narrow} part of a container, so that part of the graph is {steeper}.",
             "extra": ["wide", "flatter", "negative"]},
   "mcqs": [
    {"q": "Water is poured steadily into a cylinder. What does the graph of height against time look like?", "opts": ["A straight line", "A curve that gets flatter", "A curve that gets steeper", "A flat line"], "ans": "A",
     "why": ["✓ Same width all the way, so a constant rate", "That's a container getting wider", "That's a container getting narrower", "Flat would mean the level isn't rising"], "notes": "Check they link 'same width' to 'constant rate'."},
    {"q": "A curve goes through (0, 0) and (5, 20). What is the average rate between these points?", "opts": ["4 cm per second", "20 cm per second", "5 cm per second", "100 cm per second"], "ans": "A",
     "why": ["✓ 20 ÷ 5 = 4", "That's the change in height only", "That's the change in time only", "That's 20 × 5"], "notes": "D: multiplying instead of dividing."}],
   "miscons": [
    {"who": "Kai", "task": "Water is poured steadily into a container that is wide at the bottom and narrow at the top. Describe the graph of height against time.",
     "lines": ["The bottom is wide, so lots of water goes in quickly.", "So the height rises fast at the start.", "The graph is steep, then gets flatter."], "wrong": 1,
     "why": "The water goes in at the same rate all the time. In a wide part, that water spreads out, so the height rises slowly.",
     "fix": ["The water pours in at the same rate all the time.", "The wide bottom fills slowly, the narrow top fills quickly.", "The graph is shallow, then gets steeper."],
     "notes": "Ask: if you pour one cup into a wide bowl and one cup into a narrow glass, which level goes up more?"}],
   "activity": {"title": "Read curves as a changing rate", "mins": 7,
    "tiers": {"green": [
       {"q": "Water is poured steadily into a cylinder. Is the graph of height against time a straight line, a curve that gets steeper, or a curve that gets flatter?", "a": "A straight line"},
       {"q": "A container is narrow at the bottom and wide at the top. Water is poured in steadily. When does the water level rise faster: at the start or at the end?", "a": "At the start"},
       {"q": "A curve goes through (0, 0) and (4, 12). What is the average rate of change of height for the first 4 seconds, in cm per second?", "a": "12 ÷ 4 = 3"}],
     "yellow": [
       {"q": "A curve goes through (0, 0), (5, 15) and (10, 20). Find the average rate from 0 to 5 seconds and from 5 to 10 seconds.", "a": "3 and 1 cm per second"},
       {"q": "A container is two cylinders. The bottom one is 12 cm tall and fills in 4 seconds. The top one is 8 cm tall and fills in 8 seconds. Find how fast the level rises in each. Which cylinder is wider?", "a": "3 and 1 cm per second. The top one is wider."},
       {"q": "A graph of height against time is a curve that gets flatter. Which container could it be: narrow at the bottom and wide at the top, wide at the bottom and narrow at the top, or a cylinder?", "a": "Narrow at the bottom and wide at the top"}],
     "red": [
       {"q": "Water pours at 60 cm³ a second into a cylinder with a cross-section of 20 cm². Then it reaches a wider cylinder with a cross-section of 30 cm². How fast does the level rise in each?", "a": "60 ÷ 20 = 3 and 60 ÷ 30 = 2 cm per second"},
       {"q": "Water pours at 40 cm³ a second. The bottom cylinder has a cross-section of 10 cm² and is 8 cm tall. The top cylinder has a cross-section of 20 cm² and is 10 cm tall. How long does it take to fill both?", "a": "80 ÷ 40 = 2 s, 200 ÷ 40 = 5 s: 7 seconds"},
       {"q": "A curve goes through (2, 6) and (8, 18). What is the average rate between these points?", "a": "12 ÷ 6 = 2"}]},
    "graph": {"tier": "green", **rl([0, 10, 1], [0, 20, 2], "Time (seconds)", "Height (cm)", curves=[{"pts": [[0, 0], [2, 7], [4, 12], [7, 16.5], [10, 18]], "color": "accent3"}], dots=[D(4, 12, "(4, 12)", dx=-1.6)], yl=4)}},
   "hinge": {"q": "Water is poured steadily into a container. Its graph is two straight sections: steep, then less steep. Which container is it?", "opts": ["A narrow cylinder with a wide cylinder on top", "A wide cylinder with a narrow cylinder on top", "One cylinder", "A cone with its point at the bottom"], "ans": "A", "fs": "24",
    "why": ["✓ Narrow fills fast (steep), wide fills slowly", "That gives shallow, then steep", "One cylinder gives one straight line", "A cone gives a curve, not straight sections"], "notes": "B: thinking wide = fast."}},
  {"short": "Sketch and explain", "title": "Sketch a graph from a description", "los": "Objective 2", "sectionAnim": "shapes",
   "concept": {"title": "From words to a sketch",
    "points": ["Go through the story in order. For each part, ask: going up, going down, or staying the same?",
               "Then ask: steady, speeding up or slowing down? Steady is straight. Speeding up: the curve gets steeper. Slowing down: the curve gets flatter.",
               "A sketch shows the shape, not exact values. Label the axes, and any values the story gives."],
    "key": "Up, down or flat? Then: straight, steeper or flatter?",
    "graph": ABC,
    "notes": "Ask: which of A, B, C shows a constant rate? Which is speeding up? Which is slowing down?"},
   "pairs": [
    {"change": "something that speeds up, then slows down.",
     "method": {"title": "Story to sketch", "steps": [["Up, down or flat?", "the temperature goes down"], ["Steady, speeding up or slowing down?", "fast at first, then slower"], ["Sketch the shape and label it.", "a falling curve that gets flatter, levelling off at room temperature"]]},
     "ido": {"q": "A cup of tea cools quickly at first, then more slowly, until it reaches room temperature. Sketch the graph of its temperature against time.", "steps": ["Going down", "Fast, then slower: gets flatter", "Levels off at room temperature"], "graph": SK("Time", "Temperature")},
     "wedo": {"q": "A plant grows slowly at first, then quickly, then slowly again as it reaches its full height. Sketch the graph of its height against time.", "steps": ["Going up all the time", "Slow, fast, slow: flatter, steeper, flatter", "An S shape that levels off at full height"], "graph": SK("Time", "Height")}},
    {"change": "a graph that goes up, stops, then comes down.",
     "method": {"title": "Sketch to story", "steps": [["Read each part in order.", "up, getting steeper"], ["Say what is happening, in context.", "growing faster and faster"], ["Use the words increasing, decreasing, constant rate.", "increasing at a faster and faster rate"]]},
     "ido": {"q": "The graph shows the number of bacteria against time. Describe what is happening.", "steps": ["Going up: the number is increasing", "Getting steeper", "Growing faster and faster"], "graph": SK("Time", "Bacteria", curves=[{"pts": up_steep(9, 9), "color": "accent3"}])},
     "wedo": {"q": "The graph shows the depth of snow against time. Describe what is happening.", "steps": ["Going up steadily: snow falls at a constant rate", "Flat: it stops snowing and nothing melts", "Going down, getting flatter: it melts, fast then slower"], "graph": SK("Time", "Depth of snow", lines=[L([(0, 0), (3, 6), (5, 6)])], curves=[{"pts": down_flat(4, 6, 0, 8, x0=5), "color": "accent3"}])}},
    {"change": "an oven heating up instead of a ball.",
     "method": {"title": "Which sketch fits?", "steps": [["Find the start and the end.", "starts at the ground, ends at the ground"], ["Is the change steady or not?", "slows down going up, speeds up coming down"], ["Choose the shape.", "a smooth arch, not a triangle"]]},
     "ido": {"q": "A ball is thrown straight up and caught at the same height. Sketch the graph of its height against time.", "steps": ["Starts and ends at the same height", "Slows down at the top, speeds up coming down", "A smooth arch"], "graph": SK("Time", "Height")},
     "wedo": {"q": "An oven is switched on. Its temperature goes up quickly at first, then more slowly, then stays at 200 °C. Sketch the graph of its temperature against time.", "steps": ["Starts at room temperature", "Steep, then flatter", "Flat at 200 °C"], "graph": SK("Time", "Temperature")}}],
   "cloze": {"text": "In a sketch, a straight section means a {steady} rate. A curve that gets {steeper} means it is speeding up. A curve that gets {flatter} means it is slowing down. A {flat} section means nothing is changing.",
             "extra": ["negative", "origin", "exact"]},
   "mcqs": [
    {"q": "Which description matches a curve going up that gets steeper?", "opts": ["Increasing faster and faster", "Increasing more and more slowly", "Increasing at a constant rate", "Decreasing"], "ans": "A",
     "why": ["✓ Steeper means faster", "That's a curve getting flatter", "That's a straight line", "It's going up, so increasing"], "notes": "B: mixing up steeper and flatter."},
    {"q": "Tea cools quickly, then slowly. Which sketch fits?", "opts": ["Going down, getting flatter", "Going down, getting steeper", "A straight line going down", "Going up, getting flatter"], "ans": "A",
     "why": ["✓ Fast then slow: flatter", "That's slow then fast", "That's a steady rate", "Cooling means going down"], "notes": "C: ignoring the change of speed."}],
   "miscons": [
    {"who": "Zara", "task": "A cup of tea cools quickly at first, then more slowly. Describe the sketch of its temperature against time.",
     "lines": ["The temperature goes down.", "It goes down by the same amount each minute.", "So the sketch is a straight line going down."], "wrong": 1,
     "why": "The story says it cools quickly at first and then more slowly, so the temperature does not fall by the same amount each minute. The rate is changing.",
     "fix": ["The temperature goes down.", "Fast at first, then more slowly.", "So it's a curve going down that gets flatter."],
     "notes": "Ask: which words in the story tell you the rate changes?"}],
   "activity": {"title": "Sketch a graph from a description", "mins": 7,
    "tiers": {"green": [
       {"q": "Look at the graph. Which line or curve shows something increasing at a constant rate: A, B or C?", "a": "A"},
       {"q": "A graph of height against time is a curve going up that gets flatter. Is the height increasing faster and faster, more and more slowly, or at a constant rate?", "a": "More and more slowly"},
       {"q": "A cup of tea cools quickly at first, then more slowly. Does its graph go up or down? Does it get steeper or flatter?", "a": "Down, and it gets flatter"}],
     "yellow": [
       {"q": "A plant is 5 cm tall. It grows 2 cm in week 1, 4 cm in week 2 and 6 cm in week 3. How tall is it after 3 weeks? Is its graph a straight line, a curve that gets steeper or a curve that gets flatter?", "a": "17 cm. A curve that gets steeper."},
       {"q": "An oven graph goes (0, 20) → (10, 180) → (20, 220) → (30, 220), with time in minutes and temperature in °C. Find the average rate in the first 10 minutes and in the next 10 minutes.", "a": "16 and 4 °C per minute"},
       {"q": "A ball is thrown up and caught at the same height. Which sketch shows its height against time: a smooth arch, a straight line up then a straight line down, or up then flat?", "a": "A smooth arch"}],
     "red": [
       {"q": "A bath fills steadily. The tap is turned off. Then Sam gets in. Which sketch of the water level fits: up, flat, then a sudden jump up, then flat; up, then a jump up, then flat; or up, flat, then down?", "a": "Up, flat, then a sudden jump up, then flat"},
       {"q": "A car park has 0 cars at 7 am, 60 at 8 am, 90 at 9 am and 100 at 10 am. Find the number of cars arriving each hour. Is the graph getting steeper or flatter?", "a": "60, 30 and 10. Flatter."},
       {"q": "Two containers are both 10 cm tall and both take 20 seconds to fill at the same steady rate. A is a cylinder. B is narrow at the bottom and wide at the top. How high is the water in A after 10 seconds? Which is higher after 10 seconds?", "a": "5 cm. B is higher: its narrow bottom fills faster."}]},
    "graph": {"tier": "green", **ABC}},
   "problem": {"title": "Which container?",
    "context": "Water is poured steadily into a container. The graph shows the height of the water against time. It is a straight line for the first 4 seconds, then a curve that gets flatter.",
    "question": "(a) How fast does the water rise in the first 4 seconds? (b) Which container is it?",
    "think": ["Straight means a constant rate: find it from two points.", "What shape of container gives a straight line?", "What shape gives a curve that gets flatter?"],
    "graph": rl([0, 16, 1], [0, 24, 4], "Time (seconds)", "Height (cm)", lines=[L([(0, 0), (4, 12)])], curves=[{"pts": [[4, 12], [6, 15.6], [9, 18.6], [12, 19.8], [16, 20.4]], "color": "accent3"}], dots=[D(4, 12, "(4, 12)", dx=-1.6)], xl=2),
    "answer": ["(a) 12 ÷ 4 = 3 cm per second.", "(b) A cylinder at the bottom (straight line), then a part that gets wider going up (the curve gets flatter)."],
    "notes": "Most will spot the straight part. Push for why the top must get wider, not just 'be wider'."},
   "hinge": {"q": "A car park fills quickly at first, then more slowly, until it is full. Which sketch fits the number of cars against time?", "opts": ["Up, getting flatter, then flat", "Up, getting steeper, then flat", "A straight line up, then flat", "Up, then down"], "ans": "A", "fs": "26",
    "why": ["✓ Fast then slow, then full", "That's slow then fast", "That's a steady rate", "Cars don't leave in this story"], "notes": "B: mixing up flatter and steeper."}}],
 "tiered": {
  "bronze": [["LO1", "Graph 1: what is the average rate from 0 to 4 seconds?", "12 ÷ 4 = 3 cm per second"],
             ["LO1", "Graph 1: is the water rising faster or slower as time goes on?", "Slower: the curve gets flatter"],
             ["LO1", "Water is poured steadily into a cylinder. What shape is its graph?", "A straight line"],
             ["LO2", "Which word means a rate that stays the same?", "Constant"],
             ["LO2", "A graph is a curve going up that gets steeper. Describe what is happening.", "Increasing faster and faster"]],
  "silver": [["LO1", "Graph 1: what is the average rate from 4 to 10 seconds?", "6 ÷ 6 = 1 cm per second"],
             ["LO1", "Is the container for Graph 1 getting wider or narrower going up?", "Wider"],
             ["LO2", "Sketch the temperature of an ice lolly taken out of a freezer and left in a warm room.", "Going up, getting flatter, levelling off at room temperature"],
             ["LO2", "A tank fills at a constant rate, stops, then empties slowly at first and then faster. Sketch the graph.", "Straight up, flat, then down getting steeper"],
             ["LO1", "Water pours at 50 cm³ a second into a cylinder with a cross-section of 25 cm². How fast does the level rise?", "2 cm per second"]],
  "gold": [["LO1", "Graph 1: what is the average rate for the whole 16 seconds?", "20 ÷ 16 = 1.25 cm per second"],
           ["LO1", "A container is a cone with its point at the top. Sketch its height–time graph and explain the shape.", "Gets narrower, so it rises faster and faster: steeper"],
           ["LO2", "Describe a story for a graph that goes up steeply, then is flat, then goes down in a straight line.", "Any story: e.g. a bath fills fast, is left, then drains steadily"],
           ["LO1", "Water pours at 30 cm³ a second. Bottom cylinder: 15 cm², 6 cm tall. Top cylinder: 10 cm², 9 cm tall. How long to fill both?", "90 ÷ 30 = 3 s, 90 ÷ 30 = 3 s: 6 seconds"],
           ["LO2", "Explain why the graph of a ball thrown up is a smooth arch, not a triangle.", "Its speed changes gradually: it slows to a stop at the top, then speeds up"]]},
 "exitA": [{"q": "A curve goes through (0, 0) and (5, 15). What is the average rate between these points?", "a": "15 ÷ 5 = 3"},
           {"q": "Water is poured steadily into a container that is wide at the bottom and narrow at the top. Does the level rise faster or slower as it fills?", "a": "Faster"}],
 "exitB": [{"q": "A curve goes through (0, 0) and (6, 24). What is the average rate between these points?", "a": "24 ÷ 6 = 4"},
           {"q": "Water is poured steadily into a container that is narrow at the bottom and wide at the top. Does the level rise faster or slower as it fills?", "a": "Slower"}],
 "plenary": {"q": "Why does a container that gets wider give a curve that gets flatter? Use the words rate and steepness.",
   "follow": "Next lesson: speed, the most important rate of all. How do you work out how fast something is moving?",
   "graph": VASE,
   "notes": "The water goes in at a constant rate but spreads over a bigger area, so the rate the height rises goes down: the steepness goes down."},
}
save(Ld, "u7-l4")
