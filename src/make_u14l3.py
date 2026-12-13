# Builds u14-l3.json: Year 8 Unit 14 Lesson 3, Nets of cuboids
# L.O.1 3-D means three dimensions: identify the dimensions of a cuboid from a drawing or a net
# L.O.2 visualise cuboids made from nets, and construct nets of cuboids
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cuboid, cubnet, cubnet_rects
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def netsize(l, w, h): return 2 * h + l, 2 * w + 2 * h   # cross net, lid on the back: across, down

C532 = cuboid(5, 3, 2); C846 = cuboid(8, 4, 6); C632 = cuboid(6, 3, 2)
N432 = cubnet(4, 3, 2); N521 = cubnet(5, 2, 1); N532 = cubnet(5, 3, 2)
N321 = cubnet(3, 2, 1, grid=True, unit=None); N422 = cubnet(4, 2, 2, grid=True, unit=None)
assert netsize(4, 3, 2) == (8, 10) and netsize(5, 2, 1) == (7, 6) and netsize(20, 8, 30) == (80, 76)
# Ava's wrong net for 4 × 3 × 2: side faces drawn 2 by 2 instead of 2 by 3
R = cubnet_rects(4, 3, 2); R[3] = [0, 5, 2, 7]; R[4] = [6, 5, 8, 7]
AVA = cubnet(4, 3, 2, rects=R, dims=False, hl=[3, 4])

Ld = {
 "id": "U14-L3", "unit": "Year 8 · Volume and surface area of prisms", "title": "Nets of cuboids",
 "objectives": [
  {"n": "1", "short": "Dimensions", "head": "Three dimensions",
   "text": "I can explain what three-dimensional means, and find the length, width and height of a cuboid from a drawing or a net.",
   "pos": "Understand 3-D means three-dimensions; be able to identify the dimensions of a cuboid from a 2-D representation or net; experience using vocabulary including dimensions", "cycle": "Part 1"},
  {"n": "2", "short": "Nets", "head": "Nets of cuboids",
   "text": "I can draw a net of a cuboid with the right dimensions, and picture the cuboid a net will make.",
   "pos": "Experience visualising cuboids being created from nets; be able to construct nets of cuboids; experience using vocabulary including face, edge, vertex/vertices, net", "cycle": "Part 2"}],
 "timing": TIMING("three dimensions", "nets of cuboids"), "pace": PACE,
 "resources": "Squared paper, rulers, scissors and sticky tape. A few small boxes (tissue, cereal, toothpaste) to open out flat. Exit ticket B slips.",
 "prereq": [
  {"title": "Nets of cubes", "remind": "A net is a 3-D shape opened out flat. A cube's net has 6 squares.", "eg": "the cross"},
  {"title": "Faces, edges and vertices", "remind": "A cuboid has 6 faces, 12 edges and 8 vertices.", "eg": "a shoebox"},
  {"title": "Area of a rectangle", "remind": "Area = length × width.", "eg": "5 cm by 3 cm: 15 cm²"}],
 "explore": {"title": "build a box",
  "intro": "A guided investigation, then free play. Change the box's length, width and height, and watch its net change. Drag the slider to fold the net up.",
  "prompts": ["What are the three dimensions of a box?", "Which faces of a cuboid match? How can you see that in its net?", "How can you work out the dimensions of a cuboid from its net?", "Where else could the lid go?"]},
 "keywords": [KW["three-dimensional"], KW["dimensions"], KW["cuboid"], KW["net"], KW["face"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L2 Nets of cubes", "q": "A cube has edges 3 cm long. Find the area of its net.", "a": "54 cm²"},
  {"tag": "LAST WEEK · U13 L7 Area and perimeter of compound shapes (1)", "q": "A quarter circle of radius 10 cm is cut out of a 10 cm square. Find the area left, to 1 d.p.", "a": "21.5 cm²"},
  {"tag": "LAST MONTH · U12 L3 Bearings and polar grids", "q": "A is 3 km from O on a bearing of 000°. B is 4 km from O on a bearing of 180°. How far apart are A and B?", "a": "7 km"},
  {"tag": "LAST YEAR · Y7 U15 L7 Modelling division by fractions II", "q": "Work out 3 ÷ 1/2.", "a": "6"}],
 "cycles": [
  {"short": "Dimensions", "title": "Three dimensions", "los": "Objective 1", "sectionAnim": "dims",
   "concept": {"title": "Length, width and height",
    "points": ["A 3-D (three-dimensional) shape has three dimensions: length, width and height.",
               "A cuboid has 3 pairs of identical opposite faces: top and bottom, front and back, left and right.",
               "Each dimension is the length of 4 of the cuboid's 12 edges."],
    "key": "3-D: length, width and height.",
    "graph": C532,
    "notes": "5 cm long, 3 cm wide, 2 cm high: faces 5 by 3, 5 by 2 and 3 by 2, two of each."},
   "pairs": [
    {"change": "reading the dimensions.",
     "method": {"title": "Reading the dimensions", "steps": [["Length: along the front, left to right.", "5 cm"], ["Width: from front to back.", "3 cm"], ["Height: from the bottom up.", "2 cm"]]},
     "ido": {"q": "What are the dimensions of this cuboid?", "steps": ["Length 5 cm", "Width 3 cm", "Height 2 cm"], "graph": C532},
     "wedo": {"q": "What are the dimensions of this cuboid?", "steps": ["Length 8 cm", "Width 4 cm", "Height 6 cm"], "graph": C846}},
    {"change": "the faces.",
     "method": {"title": "The faces of a cuboid", "steps": [["Top and bottom: length by width.", "2 of 5 by 3"], ["Front and back: length by height.", "2 of 5 by 2"], ["Left and right: width by height.", "2 of 3 by 2"]]},
     "ido": {"q": "Describe the faces of a cuboid 5 cm by 3 cm by 2 cm.", "steps": ["2 faces 5 cm by 3 cm", "2 faces 5 cm by 2 cm", "2 faces 3 cm by 2 cm"]},
     "wedo": {"q": "Describe the faces of a cuboid 6 cm by 4 cm by 1 cm.", "steps": ["2 faces 6 cm by 4 cm", "2 faces 6 cm by 1 cm", "2 faces 4 cm by 1 cm"]}},
    {"change": "the edges.",
     "method": {"title": "The total length of the edges", "steps": [["4 edges are the length.", "4 × 5 = 20 cm"], ["4 edges are the width, 4 are the height.", "4 × 3 = 12 cm, 4 × 2 = 8 cm"], ["Add them.", "20 + 12 + 8 = 40 cm"]]},
     "ido": {"q": "A cuboid is 5 cm by 3 cm by 2 cm. Find the total length of its edges.", "steps": ["4 × 5 = 20 cm", "4 × 3 = 12 cm, 4 × 2 = 8 cm", "40 cm"]},
     "wedo": {"q": "A cuboid is 6 cm by 4 cm by 1 cm. Find the total length of its edges.", "steps": ["4 × 6 = 24 cm", "4 × 4 = 16 cm, 4 × 1 = 4 cm", "44 cm"]}}],
   "cloze": {"text": "A {three-dimensional} shape has length, width and {height}. A cuboid has 3 pairs of {identical} opposite faces, and each dimension is the length of {4} edges.",
             "extra": ["flat", "area", "2"]},
   "mcqs": [
    {"q": "A cuboid is 6 cm by 4 cm by 3 cm. How many of its faces measure 6 cm by 3 cm?", "opts": ["2", "1", "4", "6"], "ans": "A",
     "why": ["✓ Opposite faces match: front and back", "Opposite faces come in pairs", "That's the number of edges of each length", "That's all the faces"], "notes": ""},
    {"q": "How many dimensions does a cuboid have?", "opts": ["3", "2", "6", "12"], "ans": "A",
     "why": ["✓ Length, width and height", "That's a flat shape", "That's the faces", "That's the edges"], "notes": ""}],
   "miscons": [
    {"who": "Ben", "task": "A cuboid is 5 cm by 3 cm by 2 cm. Find the total length of its edges.",
     "lines": ["5 + 3 + 2", "= 10 cm"], "wrong": 0,
     "why": "A cuboid has 12 edges, not 3: there are 4 of each length. 4 × 5 + 4 × 3 + 4 × 2 = 40 cm.",
     "fix": ["4 × 5 + 4 × 3 + 4 × 2", "= 40 cm"],
     "graph": C532, "notes": "Point to the 4 edges of each length on a real box."}],
   "activity": {"title": "Three dimensions", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the height of the cuboid?", "a": "2 cm"},
       {"q": "Use the diagram. How many faces measure 6 cm by 3 cm?", "a": "2"},
       {"q": "Use the diagram. How many edges are 6 cm long?", "a": "4"}],
     "yellow": [
       {"q": "A cuboid is 5 cm long, 4 cm wide and 3 cm high. How many of its faces measure 5 cm by 3 cm?", "a": "2"},
       {"q": "A cube is 4 cm by 4 cm by 4 cm. How many of its edges are 4 cm long?", "a": "12"},
       {"q": "A cuboid is 7 cm by 2 cm by 2 cm. How many of its faces are squares?", "a": "2"}],
     "red": [
       {"q": "A cuboid is 6 cm by 4 cm by 2 cm. Find the total length of its edges.", "a": "48 cm"},
       {"q": "The edges of a cuboid add up to 60 cm. It is 7 cm long and 5 cm wide. How high is it?", "a": "3 cm"},
       {"q": "A cuboid has faces 8 cm by 5 cm and 5 cm by 3 cm. Find the area of one of its other faces.", "a": "24 cm²"}]},
    "graph": {"tier": "green", **C632}},
   "hinge": {"q": "A cuboid is 6 cm by 4 cm by 3 cm. Which of these is NOT one of its faces?", "opts": ["6 cm by 6 cm", "6 cm by 4 cm", "6 cm by 3 cm", "4 cm by 3 cm"], "ans": "A", "fs": "26",
    "why": ["✓ Every face uses two different dimensions", "Top and bottom", "Front and back", "The sides"], "notes": ""}},
  {"short": "Nets", "title": "Nets of cuboids", "los": "Objective 2", "sectionAnim": "boxfold",
   "concept": {"title": "6 rectangles in 3 matching pairs",
    "points": ["A net of a cuboid has 6 rectangles: two of each size.",
               "Faces that join in the net must have matching edges: the sides of the base are as long as the base's edges.",
               "Like a cube, a cuboid has many different nets: the lid can go on the back, the front or a side."],
    "key": "Edges that meet must match.",
    "graph": N432,
    "notes": "4 by 3 base in the middle; front and back 4 by 2; sides 2 by 3; lid on the back."},
   "pairs": [
    {"change": "reading a net.",
     "method": {"title": "Dimensions from a net", "steps": [["Find the base: the rectangle in the middle.", "4 cm by 3 cm"], ["The faces folding up from it show the height.", "2 cm"], ["Write all three.", "4 cm by 3 cm by 2 cm"]]},
     "ido": {"q": "What are the dimensions of the cuboid this net makes?", "steps": ["Base 4 cm by 3 cm", "Height 2 cm", "4 cm by 3 cm by 2 cm"], "graph": N432},
     "wedo": {"q": "What are the dimensions of the cuboid this net makes?", "steps": ["Base 5 cm by 2 cm", "Height 1 cm", "5 cm by 2 cm by 1 cm"], "graph": N521}},
    {"change": "drawing a net.",
     "method": {"title": "Drawing a net", "steps": [["Draw the base: length by width.", "3 by 2"], ["Add the front and back (length by height) and the two sides (height by width).", "3 by 1, and 1 by 2"], ["Add the lid onto one of them, and check every pair matches.", "3 by 2 on the back"]]},
     "ido": {"q": "Draw a net of a cuboid 3 cm by 2 cm by 1 cm on squared paper.", "steps": ["Base 3 by 2", "Front, back 3 by 1; sides 1 by 2", "Lid 3 by 2 on the back"], "graph": N321},
     "wedo": {"q": "Draw a net of a cuboid 4 cm by 2 cm by 2 cm on squared paper.", "steps": ["Base 4 by 2", "Front, back 4 by 2; sides 2 by 2", "Lid 4 by 2 on the back"], "graph": N422}},
    {"change": "the size of the net.",
     "method": {"title": "The size of a net", "steps": [["Across: side + base + side.", "2 + 4 + 2 = 8 cm"], ["Down: lid + back + base + front.", "3 + 2 + 3 + 2 = 10 cm"], ["So it fits on a rectangle of card this size.", "8 cm by 10 cm"]]},
     "ido": {"q": "This net is cut from a rectangle of card. How big must the card be?", "steps": ["2 + 4 + 2 = 8 cm", "3 + 2 + 3 + 2 = 10 cm", "8 cm by 10 cm"], "graph": N432},
     "wedo": {"q": "This net is cut from a rectangle of card. How big must the card be?", "steps": ["1 + 5 + 1 = 7 cm", "2 + 1 + 2 + 1 = 6 cm", "7 cm by 6 cm"], "graph": N521}}],
   "cloze": {"text": "A {net} of a cuboid has 6 rectangles, two of each size. Faces that join must have {matching} edges. The lid can go in different places, so a cuboid has many different nets.",
             "extra": ["solid", "square", "one"]},
   "mcqs": [
    {"q": "A net of a cuboid 5 cm by 3 cm by 2 cm has a 5 by 3 base. Which rectangle can join its 5 cm edge?", "opts": ["5 cm by 2 cm", "3 cm by 2 cm", "3 cm by 3 cm", "2 cm by 2 cm"], "ans": "A",
     "why": ["✓ It shares the 5 cm edge, and the height is 2 cm", "That joins the 3 cm edge", "No face is 3 by 3", "No face is 2 by 2"], "notes": ""},
    {"q": "How many rectangles are there in a net of a cuboid?", "opts": ["6", "4", "8", "12"], "ans": "A",
     "why": ["✓ One for each face", "That's just the sides", "That's the vertices", "That's the edges"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "Draw a net of a cuboid 4 cm by 3 cm by 2 cm.",
     "lines": ["I drew the 4 by 3 base, the 4 by 2 front and back, and the lid", "I made the two side faces 2 cm by 2 cm"], "wrong": 1,
     "why": "Each side face joins the 3 cm edge of the base, so it must be 3 cm long: 2 cm by 3 cm. Hers leave a gap.",
     "fix": ["I drew the 4 by 3 base, the 4 by 2 front and back, and the lid", "the side faces join the 3 cm edges, so they are 2 cm by 3 cm"],
     "graph": AVA, "notes": "Check every pair of edges that meet: they must be the same length."}],
   "activity": {"title": "Nets of cuboids", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many rectangles are in the net?", "a": "6"},
       {"q": "Use the diagram. What is the height of the cuboid the net makes?", "a": "2 cm"},
       {"q": "Use the diagram. How many rectangles in the net measure 5 cm by 2 cm?", "a": "2"}],
     "yellow": [
       {"q": "A net of a cuboid has rectangles 6 cm by 4 cm, 6 cm by 1 cm and 4 cm by 1 cm. How many of the 6 cm by 1 cm rectangles are there?", "a": "2"},
       {"q": "A net of a cuboid 3 cm by 2 cm by 1 cm is drawn on 1 cm squared paper. How many squares does the net cover?", "a": "22"},
       {"q": "A net of a cuboid has two 5 cm by 5 cm squares and four 5 cm by 2 cm rectangles. What is the height of the cuboid?", "a": "2 cm"}],
     "red": [
       {"q": "A cuboid is 4 cm long, 3 cm wide and 2 cm high. Its net is a cross with the base in the middle, the sides either side, and the lid on the back. How wide is the net (side + base + side)?", "a": "8 cm"},
       {"q": "For the same net, how long is it from the top of the lid to the bottom of the front?", "a": "10 cm"},
       {"q": "A net of a cuboid 5 cm by 2 cm by 2 cm is drawn on 1 cm squared paper. How many squares does it cover?", "a": "48"}]},
    "graph": {"tier": "green", **N532}},
   "problem": {"title": "A cereal box",
    "context": "A cereal box is 20 cm long, 8 cm wide and 30 cm high. Its net is a cross: the 20 by 8 base in the middle, the sides either side, and the lid on the back.",
    "question": "(a) How wide is the net? (b) How long is the net, from the top of the lid to the bottom of the front? (c) What is the area of the net?",
    "think": ["Across: side + base + side.", "Down: lid + back + base + front.", "Two faces of each size: 20 by 8, 20 by 30 and 8 by 30."],
    "graph": cubnet(20, 8, 30),
    "answer": ["(a) 30 + 20 + 30 = 80 cm.", "(b) 8 + 30 + 8 + 30 = 76 cm.", "(c) 2 × (160 + 600 + 240) = 2000 cm²."],
    "notes": "(c) is the surface area of the box: next lesson."},
   "hinge": {"q": "A net has a 6 by 4 base and the cuboid is 3 cm high. Which rectangle is NOT in the net?", "opts": ["6 cm by 6 cm", "6 cm by 3 cm", "4 cm by 3 cm", "6 cm by 4 cm"], "ans": "A", "fs": "26",
    "why": ["✓ No face is 6 by 6", "Front and back", "The sides", "The base and lid"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. What are the dimensions of the cuboid?", "5 cm by 3 cm by 2 cm",
        ["Length 5 cm", "Width 3 cm", "Height 2 cm"],
        tw("Use the diagram. What are the dimensions of the cuboid?", "8 cm by 4 cm by 6 cm", ["Length 8 cm", "Width 4 cm", "Height 6 cm"], C846), C532),
   item("LO1", "Describe the faces of a cuboid 7 cm by 3 cm by 2 cm.", "2 of 7 by 3, 2 of 7 by 2, 2 of 3 by 2",
        ["Top and bottom 7 by 3", "Front and back 7 by 2", "Sides 3 by 2"],
        tw("Describe the faces of a cuboid 5 cm by 5 cm by 1 cm.", "2 of 5 by 5, 4 of 5 by 1", ["Top and bottom 5 by 5", "Front and back 5 by 1", "Sides 5 by 1"])),
   item("LO2", "Use the diagram. What are the dimensions of the cuboid this net makes?", "4 cm by 3 cm by 2 cm",
        ["Base 4 by 3", "Height 2", "4 cm by 3 cm by 2 cm"],
        tw("Use the diagram. What are the dimensions of the cuboid this net makes?", "5 cm by 2 cm by 1 cm", ["Base 5 by 2", "Height 1", "5 cm by 2 cm by 1 cm"], N521), N432),
   item("LO2", "Draw a net of a cuboid 4 cm by 1 cm by 1 cm on squared paper.", "4 rectangles 4 by 1 in a row, with a 1 by 1 square on each side of one of them",
        ["Base 4 by 1", "Front, back, lid 4 by 1", "Two 1 by 1 ends"],
        tw("Draw a net of a cuboid 2 cm by 2 cm by 3 cm on squared paper.", "Two 2 by 2 squares and four 2 by 3 rectangles", ["Base 2 by 2", "Four sides 2 by 3", "Lid 2 by 2"])),
   item("LO1", "A cuboid is 6 cm by 2 cm by 1 cm. Find the total length of its edges.", "36 cm",
        ["4 × 6 = 24", "4 × 2 = 8, 4 × 1 = 4", "36 cm"],
        tw("A cuboid is 3 cm by 3 cm by 5 cm. Find the total length of its edges.", "44 cm", ["4 × 3 = 12", "4 × 3 = 12, 4 × 5 = 20", "44 cm"]))],
  "silver": [
   item("LO2", "Use the diagram. How big a rectangle of card is needed for this net?", "8 cm by 10 cm",
        ["Across: 2 + 4 + 2 = 8", "Down: 3 + 2 + 3 + 2 = 10", "8 cm by 10 cm"],
        tw("Use the diagram. How big a rectangle of card is needed for this net?", "7 cm by 6 cm", ["1 + 5 + 1 = 7", "2 + 1 + 2 + 1 = 6", "7 cm by 6 cm"], N521), N432),
   item("LO1", "The edges of a cuboid add up to 56 cm. It is 6 cm long and 5 cm wide. How high is it?", "3 cm",
        ["56 ÷ 4 = 14", "14 − 6 − 5", "= 3 cm"],
        tw("The edges of a cuboid add up to 100 cm. It is 12 cm long and 8 cm wide. How high is it?", "5 cm", ["100 ÷ 4 = 25", "25 − 12 − 8", "= 5 cm"])),
   item("LO2", "A net of a cuboid 3 cm by 2 cm by 2 cm is drawn on 1 cm squared paper. How many squares does it cover?", "32",
        ["Two 3 by 2 = 12", "Two 3 by 2 = 12, two 2 by 2 = 8", "12 + 12 + 8 = 32"],
        tw("A net of a cuboid 4 cm by 3 cm by 1 cm is drawn on 1 cm squared paper. How many squares does it cover?", "38", ["Two 4 by 3 = 24", "Two 4 by 1 = 8, two 3 by 1 = 6", "38"])),
   item("LO2", "Use the diagram. Ava drew this net of a cuboid 4 cm by 3 cm by 2 cm. Explain what is wrong.", "The blue side faces should be 2 cm by 3 cm to match the 3 cm edges of the base.",
        ["The sides join the 3 cm edges of the base", "So they must be 3 cm long", "They should be 2 cm by 3 cm"],
        tw("Leo drew a net of a cuboid 5 cm by 2 cm by 1 cm with all six faces 5 cm by 2 cm. Explain what is wrong.", "Only the top and bottom are 5 by 2: the front and back are 5 by 1 and the ends 2 by 1.", ["Faces use two different dimensions", "5 by 1 and 2 by 1 are missing", "Only 2 faces are 5 by 2"]), AVA),
   item("LO1", "A cuboid has faces 9 cm by 4 cm and 4 cm by 2 cm. What are its dimensions?", "9 cm by 4 cm by 2 cm",
        ["Both faces use 4 cm", "The other dimensions are 9 cm and 2 cm", "9 cm by 4 cm by 2 cm"],
        tw("A cuboid has faces 10 cm by 3 cm and 10 cm by 6 cm. Find the area of its other face.", "18 cm²", ["Both use 10 cm", "The others are 3 cm and 6 cm", "3 × 6 = 18 cm²"]))],
  "gold": [
   item("LO2", "The net of a cuboid covers 22 squares of 1 cm squared paper. Its edges are whole numbers of centimetres. Find two different cuboids it could be.", "3 cm by 2 cm by 1 cm, or 5 cm by 1 cm by 1 cm",
        ["Net = 2 × (lw + lh + wh) = 22, so lw + lh + wh = 11", "3, 2, 1: 6 + 3 + 2 = 11 ✓", "5, 1, 1: 5 + 5 + 1 = 11 ✓"],
        tw("The net of a cuboid covers 34 squares of 1 cm squared paper. Its edges are whole numbers. Find two different cuboids it could be.", "5 by 2 by 1, or 8 by 1 by 1",
           ["lw + lh + wh = 17", "5, 2, 1: 10 + 5 + 2 = 17 ✓", "8, 1, 1: 8 + 8 + 1 = 17 ✓"])),
   item("LO1", "A cuboid has faces of area 12 cm², 8 cm² and 6 cm². Find its dimensions.", "4 cm by 3 cm by 2 cm",
        ["Find three numbers whose products in pairs are 12, 8 and 6", "4 × 3 = 12, 4 × 2 = 8, 3 × 2 = 6", "4 cm by 3 cm by 2 cm"],
        tw("A cuboid has faces of area 20 cm², 15 cm² and 12 cm². Find its dimensions.", "5 cm by 4 cm by 3 cm", ["Pairs multiply to 20, 15 and 12", "5 × 4, 5 × 3, 4 × 3", "5 cm by 4 cm by 3 cm"])),
   item("LO2", "A net of a cuboid 4 cm by 3 cm by 2 cm is laid out as a cross with the lid on the back. Move the lid onto a side face instead. Is the new net wider or narrower, and by how much?", "Wider by 4 cm (8 → 12 cm), and 3 cm shorter (10 → 7 cm)",
        ["Lid on the back: 8 cm wide, 10 cm long", "Lid on a side: 2 + 4 + 2 + 4 = 12 cm wide, 2 + 3 + 2 = 7 cm long", "4 cm wider"],
        tw("For the same cuboid, move the lid onto the front instead of the back. Does the size of the card needed change?", "No: it is still 8 cm by 10 cm", ["Down: back + base + front + lid = 2 + 3 + 2 + 3", "= 10 cm, the same as before", "Across is still 8 cm: no change"])),
   item("LO1", "The edges of a cube add up to 84 cm. Find the area of its net.", "294 cm²",
        ["84 ÷ 12 = 7 cm", "7 × 7 = 49 cm²", "6 × 49 = 294 cm²"],
        tw("The edges of a cube add up to 60 cm. Find the area of its net.", "150 cm²", ["60 ÷ 12 = 5 cm", "5 × 5 = 25 cm²", "6 × 25 = 150 cm²"])),
   item("LO2", "A box with no lid is 10 cm by 6 cm by 4 cm. Its net is cut from a 1 cm squared grid. How many squares does it cover?", "188",
        ["With a lid: 2 × (60 + 40 + 24) = 248", "No lid: take away one 10 by 6 face", "248 − 60 = 188"],
        tw("An open-topped box is 5 cm by 5 cm by 3 cm. How many 1 cm squares does its net cover?", "85", ["Base 5 × 5 = 25", "Four sides 5 × 3 = 15 each: 60", "25 + 60 = 85"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A cuboid is 6 cm by 3 cm by 2 cm. How many of its faces are 6 cm by 2 cm?", "a": "2"},
           {"q": "Sketch a net of a cuboid 3 cm by 2 cm by 1 cm.", "a": "6 rectangles: two 3 by 2, two 3 by 1, two 2 by 1, correctly joined"}],
 "exitB": [{"q": "What are the three dimensions of a cuboid?", "a": "Length, width and height"},
           {"q": "A cuboid is 5 cm by 4 cm by 1 cm. Find the total length of its edges.", "a": "40 cm"}],
 "plenary": {"q": "How can you check that a net of a cuboid will fold up properly before you cut it out?",
   "follow": "Next lesson: surface area of cuboids.",
   "graph": N432,
   "notes": "Six rectangles, two of each size; every pair of edges that meet must be the same length."},
}
save(Ld, "u14-l3")
