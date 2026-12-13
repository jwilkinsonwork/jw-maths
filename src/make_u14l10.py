# Builds u14-l10.json: Year 8 Unit 14 Lesson 10, Volume of cuboids
# L.O.1 understand why the volume of a cuboid is the product of its dimensions; calculate it
# L.O.2 explain how to find the volume of a cuboid: missing lengths, mixed units, shapes made of cuboids
import sys; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import voxels, cuboid, prism
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def box(l, w, h): return [(x, y, z) for x in range(l) for y in range(w) for z in range(h)]
def V(cells, **o): return voxels(cells=cells, **o)
def CU(l, w, h, a="cm", b=None, c=None, s=1.0, **o):
    """A labelled cuboid drawn l*s by w*s by h*s; a/b/c override the labels (b, c default to the same unit as a)."""
    la = a if " " in a or a in ("l", "w", "h", "?") else f"{num(l)} {a}"
    lb = b if b is not None else f"{num(w)} {a}"; lc = c if c is not None else f"{num(h)} {a}"
    return cuboid(l * s, w * s, h * s, labs=[{"e": [0, 1], "t": la}, {"e": [1, 2], "t": lb}, {"e": [0, 4], "t": lc}], **o)
def LSH(a, b, c, d, L):
    """An L-shaped solid made of two cuboids: a bottom slab a long and b high, an upright c wide reaching height d, all L deep."""
    poly = [(0, 0), (a, 0), (a, b), (c, b), (c, d), (0, d)]
    labs = [{"e": [0, 1], "t": f"{a} cm"}, {"e": [1, 2], "t": f"{b} cm"}, {"e": [5, 0], "t": f"{d} cm"}, {"e": [4, 5], "t": f"{c} cm"}, {"e": [1, 7], "t": f"{L} cm"}]
    return prism(poly, L, labs=labs)
def lvol(a, b, c, d, L): return a * b * L + c * (d - b) * L
assert lvol(6, 2, 2, 5, 4) == 72 and lvol(8, 3, 3, 6, 5) == 165 and lvol(7, 2, 3, 6, 4) == 104 and lvol(5, 2, 2, 4, 3) == 42

C432 = V(box(4, 3, 2)); C534 = V(box(5, 3, 4)); C623 = V(box(6, 2, 3))
TANK = CU(8, 3, 4, b="30 cm", c="40 cm", a="80 cm", extra=[{"p": [[0, 0, 0], [8, 0, 0], [8, 0, 2.5], [0, 0, 2.5]], "fill": "#3E7BFA", "op": 0.55},
                                                        {"p": [[0, 0, 2.5], [8, 0, 2.5], [8, 3, 2.5], [0, 3, 2.5]], "fill": "#3E7BFA", "op": 0.55}])

Ld = {
 "id": "U14-L10", "unit": "Year 8 · Volume and surface area of prisms", "title": "Volume of cuboids",
 "objectives": [
  {"n": "1", "short": "V = l × w × h", "head": "Why length × width × height?",
   "text": "I can explain why the volume of a cuboid is length × width × height, and use it to find a volume.",
   "pos": "Understand why the volume of a cuboid can be calculated by multiplying its dimensions; be able to calculate the volume of a cuboid", "cycle": "Part 1"},
  {"n": "2", "short": "Explain", "head": "Explaining and working backwards",
   "text": "I can explain how to find the volume of a cuboid, including a missing length, lengths in different units and shapes made of cuboids.",
   "pos": "Experience explaining how to find the volume of a cuboid; be able to calculate the volume of a cuboid", "cycle": "Part 2"}],
 "timing": TIMING("why length × width × height?", "explaining and working backwards"), "pace": PACE,
 "resources": "Multilink or centimetre cubes for each pair. Calculators for Part 2 (optional). Exit ticket B slips.",
 "prereq": [
  {"title": "Counting cubes", "remind": "Count one layer, then multiply by the number of layers.", "eg": "12 in a layer, 2 layers: 24 cm³"},
  {"title": "Inverse operations", "remind": "Division undoes multiplication.", "eg": "20 × 3 = 60, so 60 ÷ 20 = 3"},
  {"title": "Metric units", "remind": "1 m = 100 cm.", "eg": "2 m = 200 cm; 1.5 m = 150 cm"}],
 "explore": {"title": "stretch a cuboid",
  "intro": "A guided investigation, then free play. Drag the corner of the base to change the length and width, and drag the height bar to stack layers. Drag the 3-D view to turn it round.",
  "prompts": ["How many cubes are in one layer? Why?", "What happens to the volume when you add a layer?", "Why does length × width × height give the volume?", "How can you work out a missing length from the volume?"]},
 "keywords": [KW["volume"], KW["cuboid"], KW["layer"], KW["product"], KW["formula"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L9 Volume by counting cubes", "q": "How many 1 cm cubes make a 3 cm cube?", "a": "27"},
  {"tag": "LAST WEEK · U14 L6 Nets of prisms", "q": "How many faces are there in the net of a triangular prism?", "a": "5"},
  {"tag": "LAST MONTH · U13 L2 Circle constructions", "q": "You set your compasses 6 cm apart and draw a circle. What is its diameter?", "a": "12 cm"},
  {"tag": "LAST YEAR · Y7 U16 L2 In the same ratio", "q": "A recipe uses 3 eggs for every 2 cups of flour. How many eggs go with 8 cups of flour?", "a": "12"}],
 "cycles": [
  {"short": "V = l × w × h", "title": "Why length × width × height?", "los": "Objective 1", "sectionAnim": "layers",
   "concept": {"title": "Layers of cubes",
    "points": ["One layer of a cuboid holds length × width cubes.",
               "There are as many layers as the height.",
               "So volume = length × width × height: V = l × w × h. It works for decimal lengths too."],
    "key": "V = l × w × h",
    "graph": C432,
    "notes": "One layer: 4 × 3 = 12 cubes. 2 layers: 4 × 3 × 2 = 24 cm³."},
   "pairs": [
    {"change": "layers to a formula.",
     "method": {"title": "From layers to a formula", "steps": [["Cubes in one layer: length × width.", "5 × 3 = 15"], ["Number of layers: the height.", "4"], ["Volume = l × w × h.", "15 × 4 = 60 cm³"]]},
     "ido": {"q": "A cuboid made of 1 cm cubes is 5 cm long, 3 cm wide and 4 cm high. Find its volume.", "steps": ["One layer: 5 × 3 = 15", "4 layers", "60 cm³"], "graph": C534},
     "wedo": {"q": "A cuboid made of 1 cm cubes is 6 cm long, 2 cm wide and 3 cm high. Find its volume.", "steps": ["One layer: 6 × 2 = 12", "3 layers", "36 cm³"], "graph": C623}},
    {"change": "using the formula.",
     "method": {"title": "Using V = l × w × h", "steps": [["Write the formula.", "V = l × w × h"], ["Substitute the lengths.", "8 × 5 × 3"], ["Work it out and give the units.", "120 cm³"]]},
     "ido": {"q": "Find the volume of this cuboid.", "steps": ["V = l × w × h", "8 × 5 × 3", "120 cm³"], "graph": CU(8, 5, 3, s=0.6)},
     "wedo": {"q": "Find the volume of this cuboid.", "steps": ["V = l × w × h", "7 × 4 × 6", "168 cm³"], "graph": CU(7, 4, 6, s=0.6)}},
    {"change": "decimal lengths.",
     "method": {"title": "Decimal lengths", "steps": [["Multiply an easy pair first.", "2.5 × 4 = 10"], ["Multiply by the third length.", "10 × 6 = 60"], ["Give the units.", "60 cm³"]]},
     "ido": {"q": "A cuboid is 2.5 cm by 4 cm by 6 cm. Find its volume.", "steps": ["2.5 × 4 = 10", "10 × 6 = 60", "60 cm³"], "graph": CU(2.5, 4, 6, s=0.6)},
     "wedo": {"q": "A cuboid is 1.5 m by 2 m by 3 m. Find its volume.", "steps": ["1.5 × 2 = 3", "3 × 3 = 9", "9 m³"], "graph": CU(1.5, 2, 3, a="m")}}],
   "cloze": {"text": "One {layer} of a cuboid holds length × width cubes. The number of layers is the {height}. So the volume is the {product} of the three dimensions: V = l × w × h.",
             "extra": ["sum", "perimeter", "edge"]},
   "mcqs": [
    {"q": "A cuboid is 6 cm by 5 cm by 2 cm. What is its volume?", "opts": ["60 cm³", "13 cm³", "30 cm³", "120 cm³"], "ans": "A",
     "why": ["✓ 6 × 5 × 2", "Added the dimensions", "Only one layer", "Doubled again"], "notes": ""},
    {"q": "Why does V = l × w × h work for a cuboid?", "opts": ["l × w cubes fit in one layer, and there are h layers", "You multiply the areas of the faces", "It is the same as the surface area", "It counts the edges"], "ans": "A",
     "why": ["✓ Layer × number of layers", "Multiplying face areas gives far too much", "Surface area adds the face areas", "Edges are lengths, not cubes"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "Find the volume of a cuboid 5 cm by 4 cm by 3 cm.",
     "lines": ["5 + 4 + 3", "= 12 cm³"], "wrong": 0,
     "why": "Adding the dimensions doesn't count the cubes. One layer has 5 × 4 = 20 cubes and there are 3 layers: 5 × 4 × 3 = 60 cm³.",
     "fix": ["One layer: 5 × 4 = 20", "3 layers: 5 × 4 × 3 = 60 cm³"],
     "graph": CU(5, 4, 3, s=0.7), "notes": "Build one layer with cubes, then stack."}],
   "activity": {"title": "Why length × width × height?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many 1 cm cubes fit in one layer?", "a": "24"},
       {"q": "Use the diagram. How many layers are there?", "a": "3"},
       {"q": "Use the diagram. What is the volume of the cuboid?", "a": "72 cm³"}],
     "yellow": [
       {"q": "A cuboid is 9 cm by 4 cm by 5 cm. Find its volume.", "a": "180 cm³"},
       {"q": "A cube has edges of 6 cm. Find its volume.", "a": "216 cm³"},
       {"q": "A box is 2.5 cm by 8 cm by 3 cm. Find its volume.", "a": "60 cm³"}],
     "red": [
       {"q": "A cuboid is 10 cm by 4 cm by 3 cm. Its length is doubled. What is its new volume?", "a": "240 cm³"},
       {"q": "A cuboid is 5 cm by 4 cm by 3 cm. Every edge is doubled. How many times bigger is the volume?", "a": "8"},
       {"q": "A 4 cm cube and a cuboid 8 cm by 2 cm by 3 cm. How much bigger is the larger volume?", "a": "16 cm³ (the cube)"}]},
    "graph": {"tier": "green", **CU(6, 4, 3, s=0.7)}},
   "hinge": {"q": "A cuboid is 7 cm by 3 cm by 2 cm. What is its volume?", "opts": ["42 cm³", "12 cm³", "21 cm³", "42 cm²"], "ans": "A", "fs": "26",
    "why": ["✓ 7 × 3 × 2", "Added the dimensions", "One layer", "Volume is in cm³"], "notes": ""}},
  {"short": "Explain", "title": "Explaining and working backwards", "los": "Objective 2", "sectionAnim": "back",
   "concept": {"title": "Working backwards and units",
    "points": ["Explain in steps: one layer is l × w; there are h layers; so V = l × w × h.",
               "To find a missing length, divide the volume by the other two lengths multiplied together.",
               "Change all the lengths to the same unit before you multiply. A shape made of cuboids: split it, then add."],
    "key": "Missing length = volume ÷ (the other two lengths multiplied)",
    "graph": CU(5, 4, 3, c="h", s=0.7),
    "notes": "V = 60 cm³: 5 × 4 = 20, so h = 60 ÷ 20 = 3 cm."},
   "pairs": [
    {"change": "a missing length.",
     "method": {"title": "Finding a missing length", "steps": [["Multiply the two lengths you know.", "5 × 4 = 20"], ["Divide the volume by that.", "60 ÷ 20 = 3"], ["Check: multiply all three.", "5 × 4 × 3 = 60 ✓"]]},
     "ido": {"q": "A cuboid has a volume of 60 cm³. It is 5 cm long and 4 cm wide. Find its height.", "steps": ["5 × 4 = 20", "60 ÷ 20 = 3", "3 cm"], "graph": CU(5, 4, 3, c="h", s=0.7)},
     "wedo": {"q": "A cuboid has a volume of 168 cm³. It is 7 cm long and 6 cm high. Find its width.", "steps": ["7 × 6 = 42", "168 ÷ 42 = 4", "4 cm"], "graph": CU(7, 4, 6, b="w", s=0.6)}},
    {"change": "mixed units.",
     "method": {"title": "Mixed units", "steps": [["Spot the different units.", "2 m and 50 cm"], ["Change to the same unit.", "2 m = 200 cm"], ["Multiply.", "200 × 50 × 30 = 300 000 cm³"]]},
     "ido": {"q": "A tank is 2 m long, 50 cm wide and 30 cm high. Find its volume in cm³.", "steps": ["2 m = 200 cm", "200 × 50 × 30", "300 000 cm³"], "graph": CU(6, 1.5, 0.9, a="2 m", b="50 cm", c="30 cm")},
     "wedo": {"q": "A box is 1.2 m long, 40 cm wide and 25 cm high. Find its volume in cm³.", "steps": ["1.2 m = 120 cm", "120 × 40 × 25", "120 000 cm³"], "graph": CU(6, 2, 1.25, a="1.2 m", b="40 cm", c="25 cm")}},
    {"change": "shapes made of cuboids.",
     "method": {"title": "Shapes made of cuboids", "steps": [["Split the shape into cuboids.", "a slab and an upright"], ["Find each volume.", "6 × 2 × 4 = 48 and 2 × 3 × 4 = 24"], ["Add.", "72 cm³"]]},
     "ido": {"q": "Find the volume of this L-shaped solid.", "steps": ["Split into 2 cuboids", "48 + 24", "72 cm³"], "graph": LSH(6, 2, 2, 5, 4)},
     "wedo": {"q": "Find the volume of this L-shaped solid.", "steps": ["Split into 2 cuboids", "8 × 3 × 5 = 120 and 3 × 3 × 5 = 45", "165 cm³"], "graph": LSH(8, 3, 3, 6, 5)}}],
   "cloze": {"text": "To find a missing length, {divide} the volume by the other two lengths multiplied together. Before you multiply, change the lengths to the same {unit}. A shape made of cuboids can be {split} into cuboids, then the volumes added.",
             "extra": ["add", "shape", "stretched"]},
   "mcqs": [
    {"q": "A cuboid has a volume of 80 cm³, a length of 5 cm and a width of 4 cm. What is its height?", "opts": ["4 cm", "71 cm", "16 cm", "400 cm"], "ans": "A",
     "why": ["✓ 80 ÷ 20", "Subtracted 5 and 4", "Divided by 5 only", "Multiplied instead of dividing"], "notes": ""},
    {"q": "A box is 1 m by 20 cm by 10 cm. What is its volume?", "opts": ["20 000 cm³", "200 cm³", "2000 cm³", "20 m³"], "ans": "A",
     "why": ["✓ 100 × 20 × 10", "Used 1 for 1 m", "Used 10 for 1 m", "Mixed the units"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "A tank is 2 m by 40 cm by 30 cm. Find its volume in cm³.",
     "lines": ["2 × 40 × 30", "= 2400 cm³"], "wrong": 0,
     "why": "2 m is 200 cm, not 2. Change to the same unit first: 200 × 40 × 30 = 240 000 cm³.",
     "fix": ["2 m = 200 cm", "200 × 40 × 30 = 240 000 cm³"],
     "graph": CU(6, 1.2, 0.9, a="2 m", b="40 cm", c="30 cm"), "notes": "Units first, then multiply."}],
   "activity": {"title": "Explaining and working backwards", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Multiply the two lengths you know.", "a": "40"},
       {"q": "Use the diagram. The volume is 120 cm³. Find h.", "a": "3 cm"},
       {"q": "Use the diagram. Check: what is 8 × 5 × your answer?", "a": "120"}],
     "yellow": [
       {"q": "A cuboid has a volume of 96 cm³. It is 8 cm long and 3 cm wide. Find its height.", "a": "4 cm"},
       {"q": "A cube has a volume of 125 cm³. Find the length of its edge.", "a": "5 cm"},
       {"q": "A box is 1.5 m by 40 cm by 20 cm. Find its volume in cm³.", "a": "120 000 cm³"}],
     "red": [
       {"q": "A solid is made of two cuboids: 6 cm by 4 cm by 2 cm and 3 cm by 4 cm by 5 cm. Find its total volume.", "a": "108 cm³"},
       {"q": "A fish tank is 60 cm by 30 cm by 40 cm. How many litres does it hold? (1 litre = 1000 cm³)", "a": "72 litres"},
       {"q": "A cuboid has a square base. Its height is 10 cm and its volume is 360 cm³. Find the side of the base.", "a": "6 cm"}]},
    "graph": {"tier": "green", **CU(8, 5, 3, c="h", s=0.6)}},
   "problem": {"title": "Filling a tank",
    "context": "A fish tank is 80 cm long, 30 cm wide and 40 cm high. Water is poured in to a depth of 25 cm.",
    "question": "(a) What is the volume of the tank in cm³? (b) What volume of water is in the tank? (c) How many more litres are needed to fill it to the top? (1 litre = 1000 cm³)",
    "think": ["The tank: length × width × height.", "The water is a cuboid too: what is its height?", "The gap: subtract, then change cm³ to litres."],
    "graph": TANK,
    "answer": ["(a) 80 × 30 × 40 = 96 000 cm³.", "(b) 80 × 30 × 25 = 60 000 cm³.", "(c) 96 000 − 60 000 = 36 000 cm³ = 36 litres."],
    "notes": "(c) can also be done as 80 × 30 × 15 = 36 000: the empty part is a cuboid 15 cm high."},
   "hinge": {"q": "A cuboid has a volume of 72 cm³, a length of 6 cm and a height of 3 cm. What is its width?", "opts": ["4 cm", "63 cm", "12 cm", "24 cm"], "ans": "A", "fs": "26",
    "why": ["✓ 72 ÷ 18", "Subtracted", "Divided by 6 only", "Divided by 3 only"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the volume of the cuboid.", "36 cm³",
        ["V = l × w × h", "6 × 3 × 2", "36 cm³"],
        tw("Use the diagram. Find the volume of the cuboid.", "40 cm³", ["V = l × w × h", "5 × 4 × 2", "40 cm³"], CU(5, 4, 2, s=0.7)), CU(6, 3, 2, s=0.7)),
   item("LO1", "Explain why the volume of a cuboid is length × width × height.", "Length × width cubes fit in one layer, and there are 'height' layers.",
        ["One layer: l × w cubes", "There are h layers", "So V = l × w × h"],
        tw("Explain why a 3 cm cube has a volume of 27 cm³.", "9 cubes in a layer, 3 layers: 27 cm³.", ["One layer: 3 × 3 = 9", "3 layers", "27 cm³"])),
   item("LO1", "A cube has edges of 5 cm. Find its volume.", "125 cm³",
        ["5 × 5 = 25", "× 5", "125 cm³"],
        tw("A cube has edges of 7 cm. Find its volume.", "343 cm³", ["7 × 7 = 49", "× 7", "343 cm³"])),
   item("LO2", "A cuboid has a volume of 48 cm³. It is 4 cm long and 3 cm wide. Find its height.", "4 cm",
        ["4 × 3 = 12", "48 ÷ 12", "4 cm"],
        tw("A cuboid has a volume of 70 cm³. It is 7 cm long and 5 cm wide. Find its height.", "2 cm", ["7 × 5 = 35", "70 ÷ 35", "2 cm"])),
   item("LO1", "A cuboid is 4.5 cm by 2 cm by 10 cm. Find its volume.", "90 cm³",
        ["4.5 × 2 = 9", "9 × 10", "90 cm³"],
        tw("A cuboid is 3.5 cm by 4 cm by 5 cm. Find its volume.", "70 cm³", ["3.5 × 4 = 14", "14 × 5", "70 cm³"]))],
  "silver": [
   item("LO2", "Use the diagram. Find the volume of the L-shaped solid.", "104 cm³",
        ["Split into two cuboids", "7 × 2 × 4 = 56 and 3 × 4 × 4 = 48", "104 cm³"],
        tw("Use the diagram. Find the volume of the L-shaped solid.", "42 cm³", ["Split into two cuboids", "5 × 2 × 3 = 30 and 2 × 2 × 3 = 12", "42 cm³"], LSH(5, 2, 2, 4, 3)), LSH(7, 2, 3, 6, 4)),
   item("LO2", "A box is 2 m by 60 cm by 50 cm. Find its volume in cm³.", "600 000 cm³",
        ["2 m = 200 cm", "200 × 60 × 50", "600 000 cm³"],
        tw("A box is 1.5 m by 40 cm by 30 cm. Find its volume in cm³.", "180 000 cm³", ["1.5 m = 150 cm", "150 × 40 × 30", "180 000 cm³"])),
   item("LO2", "A cube has a volume of 216 cm³. Find the length of its edge.", "6 cm",
        ["Which number × itself × itself = 216?", "6 × 6 × 6 = 216", "6 cm"],
        tw("A cube has a volume of 343 cm³. Find the length of its edge.", "7 cm", ["Try 7", "7 × 7 × 7 = 343", "7 cm"])),
   item("LO1", "A cuboid is 6 cm by 5 cm by 4 cm. Its height is doubled. What happens to its volume? Explain.", "It doubles: 120 cm³ → 240 cm³ (twice as many layers).",
        ["Before: 6 × 5 × 4 = 120", "After: 6 × 5 × 8 = 240", "Twice as many layers: it doubles"],
        tw("A cuboid is 5 cm by 3 cm by 4 cm. Its length and width are both doubled. What happens to its volume?", "×4: 60 cm³ → 240 cm³", ["Before: 60", "After: 10 × 6 × 4 = 240", "4 times as big"])),
   item("LO2", "A tank 50 cm by 40 cm by 30 cm is full of water. How many litres does it hold? (1 litre = 1000 cm³)", "60 litres",
        ["50 × 40 × 30 = 60 000 cm³", "÷ 1000", "60 litres"],
        tw("A tank 60 cm by 25 cm by 20 cm is full of water. How many litres does it hold?", "30 litres", ["60 × 25 × 20 = 30 000 cm³", "÷ 1000", "30 litres"]))],
  "gold": [
   item("LO2", "Find all the cuboids with a square base, whole-number edges in cm and a volume of 24 cm³.", "1 by 1 by 24 and 2 by 2 by 6",
        ["The base is a square number: 1, 4, 9, 16 …", "24 ÷ 1 = 24, 24 ÷ 4 = 6 (9 and 16 don't divide 24)", "1 × 1 × 24 and 2 × 2 × 6"],
        tw("Find all the cuboids with a square base, whole-number edges in cm and a volume of 36 cm³.", "1 by 1 by 36, 2 by 2 by 9, 3 by 3 by 4", ["Square bases 1, 4, 9 divide 36", "36, 9, 4", "3 cuboids"])),
   item("LO1", "Explain why a 2 cm cube has 8 times the volume of a 1 cm cube.", "Each of the 3 dimensions doubles, so the volume is × 2 × 2 × 2 = × 8.",
        ["2 × 2 × 2 = 8 cm³", "Each dimension × 2", "× 2 three times = × 8"],
        tw("How many times bigger is the volume of a 3 cm cube than a 1 cm cube?", "27", ["3 × 3 × 3", "= 27 cm³", "27 times"])),
   item("LO2", "A cuboid has a volume of 60 cm³ and a height of 5 cm. Its length is 3 times its width. Find its length and width.", "6 cm by 2 cm",
        ["Base: 60 ÷ 5 = 12 cm²", "length × width = 12 and length = 3 × width", "width 2 cm, length 6 cm"],
        tw("A cuboid has a volume of 96 cm³ and a height of 6 cm. Its length is 4 times its width. Find its length and width.", "8 cm by 2 cm", ["Base: 96 ÷ 6 = 16", "4 × width × width = 16", "width 2 cm, length 8 cm"])),
   item("LO2", "How many boxes 10 cm by 5 cm by 4 cm fit in a crate 50 cm by 20 cm by 40 cm, all packed the same way round?", "200",
        ["50 ÷ 10 = 5, 20 ÷ 5 = 4, 40 ÷ 4 = 10", "5 × 4 × 10", "200 boxes"],
        tw("How many boxes 20 cm by 10 cm by 5 cm fit in a crate 60 cm by 40 cm by 30 cm, packed the same way round?", "72", ["3, 4, 6 along each edge", "3 × 4 × 6", "72 boxes"])),
   item("LO1", "A cuboid is 2.5 cm long and 4 cm wide. Its volume is 50 cm³. Find its height.", "5 cm",
        ["2.5 × 4 = 10", "50 ÷ 10", "5 cm"],
        tw("A cuboid is 1.5 cm long and 6 cm wide. Its volume is 36 cm³. Find its height.", "4 cm", ["1.5 × 6 = 9", "36 ÷ 9", "4 cm"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Find the volume of a cuboid 7 cm by 5 cm by 2 cm.", "a": "70 cm³"},
           {"q": "A cuboid has a volume of 60 cm³, a length of 5 cm and a width of 3 cm. Find its height.", "a": "4 cm"}],
 "exitB": [{"q": "Explain why volume = length × width × height.", "a": "l × w cubes in one layer, and h layers"},
           {"q": "A box is 1 m by 30 cm by 20 cm. Find its volume in cm³.", "a": "60 000 cm³"}],
 "plenary": {"q": "Explain to someone who missed today's lesson why the volume of a cuboid is length × width × height.",
   "follow": "Next lesson: volume of prisms.",
   "graph": C432,
   "notes": "One layer has length × width cubes; there are 'height' layers. Next lesson: any prism is layers of its cross-section."},
}
save(Ld, "u14-l10")
