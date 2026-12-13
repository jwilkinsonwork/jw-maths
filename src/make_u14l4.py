# Builds u14-l4.json: Year 8 Unit 14 Lesson 4, Surface area of cuboids
# L.O.1 surface area = the total area of the faces = the area of the net; calculate it for cubes and cuboids
# L.O.2 connect face area, surface area and dimensions: work backwards, systematically
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cuboid, cubnet
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
PAIR = {0: "#9DBDFC", 5: "#9DBDFC", 1: "#F7D58B", 2: "#F7D58B", 3: "#9FE3D2", 4: "#9FE3D2"}
def sa(l, w, h): return 2 * (l * w + l * h + w * h)
def sanet(l, w, h, show=(0, 1, 2, 3, 4, 5), dims=True, unit="cm²"):
    A = [l * w, l * h, l * h, w * h, w * h, l * w]
    labs = [f"{num(A[i])}" + (f" {unit}" if unit else "") if i in show else "" for i in range(6)]
    return cubnet(l, w, h, labs=labs, dims=dims, fc=PAIR, fsz=0.9)

assert sa(4, 3, 2) == 52 and sa(5, 2, 1) == 34 and sa(5, 3, 2) == 62 and sa(6, 4, 3) == 108 and sa(6, 3, 2) == 72 and sa(4, 4, 1) == 48 and sa(10, 2, 3) == 112
assert sa(2.5, 2, 4) == 46 and 8 * 5 + 2 * (8 * 3 + 5 * 3) == 118 and sa(100, 50, 20) == 16000 and sa(5, 4, 3) == 94 and sa(6, 5, 3) == 126 and sa(5, 1, 1) == 22
assert sa(10, 10, 10) == 600 and sa(20, 15, 5) == 950 and sa(5, 3, 4) == 94 and sa(4, 3, 6) == 108
N432 = sanet(4, 3, 2, unit=""); N521 = sanet(5, 2, 1, unit="")
C532 = cuboid(5, 3, 2); C643 = cuboid(6, 4, 3); C632 = cuboid(6, 3, 2)
N543 = sanet(5, 4, 3, show=(0, 1, 3), dims=False, unit="")

Ld = {
 "id": "U14-L4", "unit": "Year 8 · Volume and surface area of prisms", "title": "Surface area of cuboids",
 "objectives": [
  {"n": "1", "short": "Surface area", "head": "Surface area",
   "text": "I can explain that surface area is the total area of all the faces (the area of the net), and calculate the surface area of a cube or cuboid.",
   "pos": "Understand the surface area of a 3-D shape is the sum of the area of its faces; understand the surface area of a 3-D shape is the area of its net; be able to calculate the surface area of a cuboid", "cycle": "Part 1"},
  {"n": "2", "short": "Working back", "head": "Working backwards",
   "text": "I can use face areas and surface area to find missing dimensions, working systematically.",
   "pos": "Experience connecting face area, surface area and dimensions; experience working systematically to solve problems involving dimensions, face area and surface area", "cycle": "Part 2"}],
 "timing": TIMING("surface area", "working backwards"), "pace": PACE,
 "resources": "Small boxes and 1 cm squared paper. Calculators for the red tier. Exit ticket B slips.",
 "prereq": [
  {"title": "Area of a rectangle", "remind": "Area = length × width, in square units.", "eg": "5 cm by 3 cm: 15 cm²"},
  {"title": "Nets of cuboids", "remind": "A net of a cuboid has 6 rectangles, two of each size.", "eg": "4 by 3, 4 by 2, 3 by 2"},
  {"title": "Square numbers", "remind": "If a square has area 49 cm², its side is 7 cm because 7 × 7 = 49.", "eg": "√36 = 6"}],
 "explore": {"title": "wrap a box",
  "intro": "A guided investigation, then free play. Change the box's dimensions and fold or unfold it. Tap the faces of the net to find their areas and add them up.",
  "prompts": ["How much card does it take to make this box?", "Why do the faces come in pairs? How does that help?", "Can two different boxes have the same surface area?", "If you know the surface area, can you find a missing dimension?"]},
 "keywords": [KW["surface area"], KW["face"], KW["net"], KW["dimensions"], KW["cube"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L3 Nets of cuboids", "q": "A cuboid is 6 cm by 4 cm by 2 cm. Find the total length of its edges.", "a": "48 cm"},
  {"tag": "LAST WEEK · U13 L8 Area and perimeter of compound shapes (2)", "q": "A track has two straights of 100 m and two semicircular ends of diameter 64 m. Find the length of one lap, to 1 d.p.", "a": "401.1 m"},
  {"tag": "LAST MONTH · U12 L4 Finding your bearings", "q": "The bearing of B from A is 070°. Find the bearing of A from B.", "a": "250°"},
  {"tag": "LAST YEAR · Y7 U15 L8 Dividing with fractions in mixed contexts", "q": "A 6 m ribbon is cut into pieces 3/4 m long. How many pieces are there?", "a": "8"}],
 "cycles": [
  {"short": "Surface area", "title": "Surface area", "los": "Objective 1", "sectionAnim": "sa",
   "concept": {"title": "The total area of all the faces",
    "points": ["The surface area of a 3-D shape is the total area of all its faces. It's the same as the area of its net.",
               "A cuboid's faces come in 3 pairs, so find the three different face areas, add them, and double.",
               "Surface area = 2lw + 2lh + 2wh. It's an area, so it's in square units: cm², m²."],
    "key": "Surface area = the area of the net.",
    "graph": N432,
    "notes": "4 by 3 by 2: 12 + 12 + 8 + 8 + 6 + 6 = 52 cm². Same colours are the matching pairs."},
   "pairs": [
    {"change": "adding up the net.",
     "method": {"title": "Surface area from a net", "steps": [["Find the area of each face of the net.", "12, 12, 8, 8, 6, 6"], ["Add them all up.", "12 + 12 + 8 + 8 + 6 + 6"], ["Give the units: square units.", "52 cm²"]]},
     "ido": {"q": "The areas of the faces of this net are shown, in cm². Find the surface area of the cuboid.", "steps": ["12, 12, 8, 8, 6, 6", "12 + 12 + 8 + 8 + 6 + 6", "52 cm²"], "graph": N432},
     "wedo": {"q": "The areas of the faces of this net are shown, in cm². Find the surface area of the cuboid.", "steps": ["10, 10, 5, 5, 2, 2", "10 + 10 + 5 + 5 + 2 + 2", "34 cm²"], "graph": N521}},
    {"change": "using the pairs.",
     "method": {"title": "Surface area of a cuboid", "steps": [["Find the three different face areas.", "5 × 3 = 15, 5 × 2 = 10, 3 × 2 = 6"], ["Add them.", "15 + 10 + 6 = 31"], ["Double it: each face has a partner.", "2 × 31 = 62 cm²"]]},
     "ido": {"q": "Find the surface area of this cuboid.", "steps": ["15, 10, 6", "31", "62 cm²"], "graph": C532},
     "wedo": {"q": "Find the surface area of this cuboid.", "steps": ["24, 18, 12", "54", "108 cm²"], "graph": C643}},
    {"change": "a cube.",
     "method": {"title": "Surface area of a cube", "steps": [["All 6 faces are the same square.", "6 faces"], ["Area of one face.", "4 × 4 = 16 cm²"], ["Times 6.", "6 × 16 = 96 cm²"]]},
     "ido": {"q": "A cube has edges 4 cm long. Find its surface area.", "steps": ["6 faces", "16 cm²", "96 cm²"]},
     "wedo": {"q": "A cube has edges 7 cm long. Find its surface area.", "steps": ["6 faces", "49 cm²", "294 cm²"]}}],
   "cloze": {"text": "The {surface area} of a shape is the total area of its {faces}. It equals the area of the {net}. A cuboid's faces come in {pairs}, so add the three different areas and double.",
             "extra": ["volume", "edges", "threes"]},
   "mcqs": [
    {"q": "Find the surface area of a 3 cm by 2 cm by 1 cm cuboid.", "opts": ["22 cm²", "11 cm²", "6 cm²", "12 cm²"], "ans": "A",
     "why": ["✓ 2 × (6 + 3 + 2)", "Forgot to double", "That's 3 × 2 × 1", "Only 4 faces"], "notes": ""},
    {"q": "Which is the surface area of a cube with edges of 2 cm?", "opts": ["24 cm²", "8 cm²", "12 cm²", "4 cm²"], "ans": "A",
     "why": ["✓ 6 × 4", "That's 2 × 2 × 2", "6 × 2: used the edge, not the face area", "One face"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "Find the surface area of a cuboid 5 cm by 3 cm by 2 cm.",
     "lines": ["5 × 3 = 15, 5 × 2 = 10, 3 × 2 = 6", "15 + 10 + 6 = 31 cm²"], "wrong": 1,
     "why": "That's only three faces: one from each pair. A cuboid has 6 faces, so double it: 2 × 31 = 62 cm².",
     "fix": ["5 × 3 = 15, 5 × 2 = 10, 3 × 2 = 6", "2 × (15 + 10 + 6) = 62 cm²"],
     "graph": C532, "notes": "Point to the hidden faces: the bottom, the back and the far end."}],
   "activity": {"title": "Surface area", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the area of the top face.", "a": "18 cm²"},
       {"q": "Use the diagram. Find the area of the front face.", "a": "12 cm²"},
       {"q": "Use the diagram. Find the surface area of the cuboid.", "a": "72 cm²"}],
     "yellow": [
       {"q": "A cube has edges 5 cm long. Find its surface area.", "a": "150 cm²"},
       {"q": "A cuboid is 4 cm by 4 cm by 1 cm. Find its surface area.", "a": "48 cm²"},
       {"q": "A cuboid is 10 cm by 2 cm by 3 cm. Find its surface area.", "a": "112 cm²"}],
     "red": [
       {"q": "A cuboid is 2.5 cm by 2 cm by 4 cm. Find its surface area.", "a": "46 cm²"},
       {"q": "A box with no lid is 8 cm long, 5 cm wide and 3 cm high. Find the area of card it is made from.", "a": "118 cm²"},
       {"q": "A cuboid is 1 m by 50 cm by 20 cm. Find its surface area in cm².", "a": "16 000 cm²"}]},
    "graph": {"tier": "green", **C632}},
   "hinge": {"q": "A cuboid is 6 cm by 2 cm by 1 cm. What is its surface area?", "opts": ["40 cm²", "20 cm²", "12 cm²", "18 cm²"], "ans": "A", "fs": "26",
    "why": ["✓ 2 × (12 + 6 + 2)", "Forgot to double", "That's 6 × 2 × 1", "Added the edges: 2 × 9"], "notes": ""}},
  {"short": "Working back", "title": "Working backwards", "los": "Objective 2", "sectionAnim": "back",
   "concept": {"title": "From surface area back to dimensions",
    "points": ["For a cube: surface area ÷ 6 gives one face; the edge is the number that squares to make it.",
               "For a cuboid with a missing dimension: take away the faces you know, and share what's left.",
               "The three face areas pin down the dimensions: find the numbers that multiply in pairs to make them. Work systematically."],
    "key": "Work backwards one step at a time.",
    "graph": N543,
    "notes": "Faces 20, 15 and 12 cm²: 5 × 4, 5 × 3, 4 × 3, so the box is 5 by 4 by 3."},
   "pairs": [
    {"change": "a cube backwards.",
     "method": {"title": "Edge of a cube from its surface area", "steps": [["Divide by 6 to get one face.", "54 ÷ 6 = 9 cm²"], ["Find the number that squares to make it.", "3 × 3 = 9"], ["That's the edge.", "3 cm"]]},
     "ido": {"q": "A cube has a surface area of 54 cm². How long is each edge?", "steps": ["9 cm²", "3 × 3 = 9", "3 cm"]},
     "wedo": {"q": "A cube has a surface area of 150 cm². How long is each edge?", "steps": ["25 cm²", "5 × 5 = 25", "5 cm"]}},
    {"change": "a missing dimension.",
     "method": {"title": "A missing dimension", "steps": [["Find the faces you know: top and bottom.", "2 × 5 × 3 = 30"], ["Take them away: the four sides are what's left.", "94 − 30 = 64"], ["The four sides are 2 × 5 × h + 2 × 3 × h = 16h. Solve.", "16h = 64, h = 4 cm"]]},
     "ido": {"q": "A cuboid is 5 cm long and 3 cm wide. Its surface area is 94 cm². How high is it?", "steps": ["30", "64", "h = 4 cm"]},
     "wedo": {"q": "A cuboid is 4 cm long and 3 cm wide. Its surface area is 108 cm². How high is it?", "steps": ["24", "84", "14h = 84, h = 6 cm"]}},
    {"change": "dimensions from face areas.",
     "method": {"title": "Dimensions from face areas", "steps": [["List the factor pairs of each area.", "12: 4 × 3, 6 × 2 …"], ["Find three numbers that make all three areas in pairs.", "4 × 3 = 12, 4 × 2 = 8, 3 × 2 = 6"], ["Check.", "4 cm by 3 cm by 2 cm"]]},
     "ido": {"q": "A cuboid has faces of area 12 cm², 8 cm² and 6 cm². Find its dimensions.", "steps": ["Factor pairs", "4, 3 and 2", "4 cm by 3 cm by 2 cm"]},
     "wedo": {"q": "A cuboid has faces of area 20 cm², 15 cm² and 12 cm². Find its dimensions.", "steps": ["Factor pairs", "5, 4 and 3", "5 cm by 4 cm by 3 cm"], "graph": N543}}],
   "cloze": {"text": "To find the edge of a cube from its surface area, {divide} by 6, then find the number that {squares} to make the face. For a missing dimension, take away the faces you {know}.",
             "extra": ["multiply", "halves", "guess"]},
   "mcqs": [
    {"q": "A cube has a surface area of 96 cm². How long is each edge?", "opts": ["4 cm", "16 cm", "6 cm", "8 cm"], "ans": "A",
     "why": ["✓ 96 ÷ 6 = 16, and 4 × 4 = 16", "That's the area of one face", "That's the number of faces", "16 ÷ 2: halved instead of square-rooting"], "notes": ""},
    {"q": "A cuboid has faces of 6 cm², 10 cm² and 15 cm². What are its dimensions?", "opts": ["2, 3 and 5 cm", "1, 6 and 10 cm", "6, 10 and 15 cm", "3, 5 and 6 cm"], "ans": "A",
     "why": ["✓ 2 × 3, 2 × 5, 3 × 5", "1 × 6 = 6, but then 1 × 10 = 10 and 6 × 10 ≠ 15", "Those are the areas", "3 × 5 = 15 but 3 × 6 ≠ 6"], "notes": ""}],
   "miscons": [
    {"who": "Isla", "task": "A cube has a surface area of 96 cm². How long is each edge?",
     "lines": ["96 ÷ 6 = 16", "so each edge is 16 cm"], "wrong": 1,
     "why": "16 cm² is the area of one face, not the edge. The edge is the number that squares to 16: 4 cm.",
     "fix": ["96 ÷ 6 = 16 cm², one face", "4 × 4 = 16, so each edge is 4 cm"],
     "graph": None, "notes": "Check: a 16 cm cube would have faces of 256 cm²."}],
   "activity": {"title": "Working backwards", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Three faces of the net are labelled with their areas, in cm². Find the surface area of the cuboid.", "a": "94 cm²"},
       {"q": "Use the diagram. The cuboid is 5 cm long and 4 cm wide. How high is it?", "a": "3 cm"},
       {"q": "Use the diagram. How many faces have an area of 15 cm²?", "a": "2"}],
     "yellow": [
       {"q": "A cube has a surface area of 24 cm². Find the area of one face.", "a": "4 cm²"},
       {"q": "A cube has a surface area of 216 cm². How long is each edge?", "a": "6 cm"},
       {"q": "A cuboid has faces of area 10 cm², 6 cm² and 15 cm². Find its surface area.", "a": "62 cm²"}],
     "red": [
       {"q": "A cuboid is 6 cm long and 5 cm wide. Its surface area is 126 cm². How high is it?", "a": "3 cm"},
       {"q": "A cuboid has faces of area 12 cm², 15 cm² and 20 cm². How long is its longest edge?", "a": "5 cm"},
       {"q": "Two different cuboids have whole-number edges and a surface area of 22 cm². One is 3 cm by 2 cm by 1 cm. How long is the longest edge of the other?", "a": "5 cm"}]},
    "graph": {"tier": "green", **N543}},
   "problem": {"title": "Wrapping presents",
    "context": "Mia has a 50 cm by 40 cm sheet of wrapping paper. Box A is a cube with 10 cm edges. Box B is 20 cm by 15 cm by 5 cm.",
    "question": "(a) Find the surface area of box A. (b) Find the surface area of box B. (c) If she covers both boxes exactly, with no overlaps, how much paper is left?",
    "think": ["A cube: 6 equal square faces.", "B: three different faces, add, then double.", "Paper: 50 × 40, then take away both surface areas."],
    "graph": cuboid(20, 15, 5),
    "answer": ["(a) 6 × 100 = 600 cm².", "(b) 2 × (300 + 100 + 75) = 950 cm².", "(c) 2000 − 600 − 950 = 450 cm²."],
    "notes": "In real life she'd need more for the overlaps: ask what difference that makes."},
   "hinge": {"q": "A cube has a surface area of 600 cm². How long is each edge?", "opts": ["10 cm", "100 cm", "60 cm", "25 cm"], "ans": "A", "fs": "26",
    "why": ["✓ 600 ÷ 6 = 100, √100 = 10", "That's one face's area", "600 ÷ 10: no reason", "600 ÷ 24: no reason"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. The areas of the faces of the net are shown, in cm². Find the surface area.", "52 cm²",
        ["12 + 12 = 24", "8 + 8 = 16, 6 + 6 = 12", "24 + 16 + 12 = 52 cm²"],
        tw("Use the diagram. The areas of the faces of the net are shown, in cm². Find the surface area.", "34 cm²", ["10 + 10 = 20", "5 + 5 = 10, 2 + 2 = 4", "34 cm²"], N521), N432),
   item("LO1", "A cube has edges 3 cm long. Find its surface area.", "54 cm²",
        ["One face: 3 × 3 = 9 cm²", "6 faces", "6 × 9 = 54 cm²"],
        tw("A cube has edges 6 cm long. Find its surface area.", "216 cm²", ["6 × 6 = 36 cm²", "6 faces", "216 cm²"])),
   item("LO1", "Use the diagram. Find the surface area of the cuboid.", "62 cm²",
        ["15, 10, 6", "15 + 10 + 6 = 31", "2 × 31 = 62 cm²"],
        tw("Use the diagram. Find the surface area of the cuboid.", "108 cm²", ["24, 18, 12", "54", "108 cm²"], C643), C532),
   item("LO1", "A cuboid is 7 cm by 2 cm by 1 cm. Find its surface area.", "46 cm²",
        ["14, 7, 2", "14 + 7 + 2 = 23", "46 cm²"],
        tw("A cuboid is 8 cm by 3 cm by 2 cm. Find its surface area.", "92 cm²", ["24, 16, 6", "46", "92 cm²"])),
   item("LO2", "A cube has a surface area of 600 cm². Find the area of one face.", "100 cm²",
        ["6 identical faces", "600 ÷ 6", "100 cm²"],
        tw("A cube has a surface area of 294 cm². Find the area of one face.", "49 cm²", ["6 faces", "294 ÷ 6", "49 cm²"]))],
  "silver": [
   item("LO2", "A cube has a surface area of 384 cm². How long is each edge?", "8 cm",
        ["384 ÷ 6 = 64 cm²", "8 × 8 = 64", "8 cm"],
        tw("A cube has a surface area of 486 cm². How long is each edge?", "9 cm", ["486 ÷ 6 = 81", "9 × 9 = 81", "9 cm"])),
   item("LO1", "A box with no lid is 10 cm by 6 cm by 4 cm. Find its outside surface area.", "188 cm²",
        ["Base: 10 × 6 = 60", "Sides: 2 × 10 × 4 + 2 × 6 × 4 = 80 + 48 = 128", "60 + 128 = 188 cm²"],
        tw("A box with no lid is 5 cm by 5 cm by 3 cm. Find its outside surface area.", "85 cm²", ["Base 25", "Sides 4 × 15 = 60", "85 cm²"])),
   item("LO2", "A cuboid is 6 cm long and 4 cm wide. Its surface area is 148 cm². How high is it?", "5 cm",
        ["Top and bottom: 2 × 24 = 48", "148 − 48 = 100", "2 × 6h + 2 × 4h = 20h = 100, h = 5 cm"],
        tw("A cuboid is 3 cm long and 2 cm wide. Its surface area is 72 cm². How high is it?", "6 cm", ["2 × 6 = 12", "72 − 12 = 60", "10h = 60, h = 6 cm"])),
   item("LO1", "A cuboid is 1.5 cm by 4 cm by 2 cm. Find its surface area.", "34 cm²",
        ["6, 3, 8", "6 + 3 + 8 = 17", "34 cm²"],
        tw("A cuboid is 2.5 cm by 2 cm by 2 cm. Find its surface area.", "28 cm²", ["5, 5, 4", "14", "28 cm²"])),
   item("LO2", "A cuboid has faces of area 6 cm², 8 cm² and 12 cm². Find its dimensions and its surface area.", "2 cm by 3 cm by 4 cm; 52 cm²",
        ["2 × 3 = 6, 2 × 4 = 8, 3 × 4 = 12", "2 by 3 by 4", "2 × (6 + 8 + 12) = 52 cm²"],
        tw("A cuboid has faces of area 10 cm², 14 cm² and 35 cm². Find its dimensions.", "2 cm by 5 cm by 7 cm", ["2 × 5 = 10", "2 × 7 = 14, 5 × 7 = 35", "2 by 5 by 7"]))],
  "gold": [
   item("LO2", "Find all the cuboids with whole-number edges and a surface area of 22 cm².", "3 by 2 by 1 and 5 by 1 by 1",
        ["2 × (lw + lh + wh) = 22, so lw + lh + wh = 11", "Smallest edge 1: 1, 1, 5 ✓ (1 + 5 + 5); 1, 2, 3 ✓ (2 + 3 + 6); 1, 3, h: 3 + 4h = 11 ✗", "Smallest edge 2: 2, 2, h: 4 + 4h = 11 ✗, and bigger is too big: just two"],
        tw("Find all the cuboids with whole-number edges and a surface area of 24 cm².", "Only the 2 cm cube", ["lw + lh + wh = 12", "Smallest edge 1: 1, 1, h: 1 + 2h ✗; 1, 2, h: 2 + 3h ✗; 1, 3, h: 3 + 4h ✗; 1, 4, h: 4 + 5h ✗; 1, 5, h: 5 + 6h ✗", "Smallest edge 2: 2, 2, 2 ✓ (4 + 4 + 4): only the cube"])),
   item("LO1", "A cube's edges are doubled. What happens to its surface area? Explain.", "It is 4 times as big: each face's area is multiplied by 2 × 2 = 4.",
        ["Edge a: 6a²", "Edge 2a: 6 × (2a)² = 24a²", "24a² ÷ 6a² = 4"],
        tw("A cube's edges are tripled. What happens to its surface area?", "It is 9 times as big", ["6a²", "6 × (3a)² = 54a²", "× 9"])),
   item("LO2", "Two cubes with 4 cm edges are glued face to face. Find the surface area of the new cuboid. Why isn't it double the surface area of one cube?", "160 cm²; two faces are glued together and hidden",
        ["One cube: 96 cm²; two: 192 cm²", "Two 16 cm² faces are hidden", "192 − 32 = 160 cm² (check: 8 × 4 × 4: 2 × (32 + 32 + 16) = 160)"],
        tw("Three cubes with 2 cm edges are glued in a row. Find the surface area.", "56 cm²", ["3 × 24 = 72", "4 faces hidden: 4 × 4 = 16", "72 − 16 = 56 cm²"])),
   item("LO2", "A cuboid has a square base. Its height is twice the base edge, and its surface area is 160 cm². Find its dimensions.", "4 cm by 4 cm by 8 cm",
        ["Edge a, height 2a: 2a² + 4 × 2a² = 10a²", "10a² = 160, a² = 16", "a = 4: 4 by 4 by 8"],
        tw("A cuboid has a square base and its height is three times the base edge. Its surface area is 350 cm². Find its dimensions.", "5 cm by 5 cm by 15 cm", ["2a² + 4 × 3a² = 14a²", "14a² = 350, a² = 25", "5 by 5 by 15"])),
   item("LO1", "A room is 5 m by 4 m by 2.5 m high. A tin of paint covers 10 m². How many tins are needed to paint the four walls and the ceiling?", "7 tins",
        ["Walls: 2 × 5 × 2.5 + 2 × 4 × 2.5 = 45 m²", "Ceiling: 20 m²; total 65 m²", "65 ÷ 10 = 6.5, so 7 tins"],
        tw("A room is 6 m by 3 m by 2.5 m. A tin covers 12 m². How many tins for the four walls only?", "4 tins", ["2 × 6 × 2.5 + 2 × 3 × 2.5 = 45 m²", "45 ÷ 12 = 3.75", "4 tins"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Find the surface area of a cuboid 4 cm by 3 cm by 1 cm.", "a": "38 cm²"},
           {"q": "A cube has a surface area of 150 cm². How long is each edge?", "a": "5 cm"}],
 "exitB": [{"q": "What does surface area mean?", "a": "The total area of all the faces of a 3-D shape"},
           {"q": "Find the surface area of a cube with edges 3 cm.", "a": "54 cm²"}],
 "plenary": {"q": "Why do we double when we find the surface area of a cuboid? When wouldn't we?",
   "follow": "Next lesson: prisms.",
   "graph": N432,
   "notes": "Opposite faces match, so each face area appears twice. Not for an open box (no lid), or when faces are hidden (glued, standing on the floor)."},
}
# Isla's misconception has no diagram
del Ld["cycles"][1]["miscons"][0]["graph"]
save(Ld, "u14-l4")
