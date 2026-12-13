# Builds u14-l9.json: Year 8 Unit 14 Lesson 9, Volume by counting cubes
# L.O.1 volume is the space a 3-D shape takes up, measured in cubic units: count the cubes
# L.O.2 visualise 3-D shapes from 2-D drawings (hidden cubes); connect dimensions and units (cm, cm², cm³)
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import voxels, hmap_cells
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

C322 = V(box(3, 2, 2)); C332 = V(box(3, 3, 2)); C432 = V(box(4, 3, 2)); C523 = V(box(5, 2, 3)); C422 = V(box(4, 2, 2))
STAIR = V(hmap_cells([[3, 2, 1], [3, 2, 1]]))                      # 12
LSHP = V(hmap_cells([[2, 2, 2], [2, 0, 0]]))                       # 8
CUBE2C = V([c for c in box(2, 2, 2) if c != (1, 0, 1)])            # 7
TUN = V([c for c in box(3, 3, 3) if not (c[0] == 1 and c[2] == 1)])  # 3 by 3 by 3 with a tunnel front to back: 24
STEP4 = V(hmap_cells([[1, 2, 3, 4], [1, 2, 3, 4]]))                # 20
PYR = V(hmap_cells([[1, 1, 1], [1, 2, 1], [1, 1, 1]]))             # 10
assert len(hmap_cells([[3, 2, 1], [3, 2, 1]])) == 12 and len(box(4, 2, 2)) == 16

Ld = {
 "id": "U14-L9", "unit": "Year 8 · Volume and surface area of prisms", "title": "Volume by counting cubes",
 "objectives": [
  {"n": "1", "short": "Volume", "head": "What is volume?",
   "text": "I can explain that volume is the amount of space a 3-D shape takes up, measured in cubic units, and find it by counting cubes.",
   "pos": "Understand volume is the amount of space a 3-D shape takes up; understand volume is measured in cubic units; be able to calculate the volume of a shape by counting cubes", "cycle": "Part 1"},
  {"n": "2", "short": "Units", "head": "Hidden cubes and units",
   "text": "I can count the cubes I can't see in a drawing, and choose cm, cm² or cm³ to match the number of dimensions.",
   "pos": "Experience visualising 3-D shapes from 2-D representations; experience connecting dimensions and units of measurement", "cycle": "Part 2"}],
 "timing": TIMING("what is volume?", "hidden cubes and units"), "pace": PACE,
 "resources": "Multilink or centimetre cubes for each pair. Isometric paper (optional). Exit ticket B slips.",
 "prereq": [
  {"title": "Dimensions", "remind": "A cuboid has length, width and height.", "eg": "4 cm by 3 cm by 2 cm"},
  {"title": "Area", "remind": "Area counts the squares that cover a flat shape: cm².", "eg": "a 4 by 3 rectangle: 12 cm²"},
  {"title": "Multiplying three numbers", "remind": "Multiply two, then multiply by the third.", "eg": "4 × 3 × 2 = 12 × 2 = 24"}],
 "explore": {"title": "build with cubes",
  "intro": "A guided investigation, then free play. Tap the squares on the plan to stack cubes. Drag the 3-D view to turn it round and find any cubes that are hidden.",
  "prompts": ["How can you count the cubes without missing any?", "Which cubes can't you see? How do you know they're there?", "Can different shapes have the same volume?", "Why is volume measured in cm³?"]},
 "keywords": [KW["volume"], KW["cubic units"], KW["three-dimensional"], KW["dimensions"], KW["cube"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L8 Cylinders", "q": "A cylinder has radius 1 cm and height 3 cm. Find its surface area in terms of π.", "a": "8π cm²"},
  {"tag": "LAST WEEK · U14 L5 Prisms", "q": "A prism has 9 faces. How many sides does its cross-section have?", "a": "7"},
  {"tag": "LAST MONTH · U13 L1 Anatomy of a circle", "q": "A circle has a diameter of 14 cm. What is its radius?", "a": "7 cm"},
  {"tag": "LAST YEAR · Y7 U16 L1 Groups", "q": "There are 2 boys for every 3 girls in a club. There are 15 girls. How many boys are there?", "a": "10"}],
 "cycles": [
  {"short": "Volume", "title": "What is volume?", "los": "Objective 1", "sectionAnim": "fill",
   "concept": {"title": "The space a shape takes up",
    "points": ["Volume is the amount of space a 3-D shape takes up.",
               "It is measured in cubic units. A 1 cm cube has a volume of 1 cubic centimetre: 1 cm³.",
               "Count the cubes systematically: count one layer, then multiply by the number of layers."],
    "key": "Volume = how many unit cubes fit inside.",
    "graph": C432,
    "notes": "One layer: 4 × 3 = 12 cubes. 2 layers: 24 cm³."},
   "pairs": [
    {"change": "counting cubes.",
     "method": {"title": "Counting cubes", "steps": [["Count the cubes along the front.", "3"], ["How many rows go back?", "2 rows: 6 in a layer"], ["How many layers?", "2 layers: 12 cubes"]]},
     "ido": {"q": "This cuboid is made of 1 cm cubes. What is its volume?", "steps": ["3 along", "× 2 rows = 6", "× 2 layers = 12 cm³"], "graph": C322},
     "wedo": {"q": "This cuboid is made of 1 cm cubes. What is its volume?", "steps": ["3 along", "× 3 rows = 9", "× 2 layers = 18 cm³"], "graph": C332}},
    {"change": "layers.",
     "method": {"title": "Layer by layer", "steps": [["Count the cubes in one layer.", "4 × 3 = 12"], ["Count the layers.", "2"], ["Multiply.", "24 cm³"]]},
     "ido": {"q": "Find the volume of this cuboid by counting layers.", "steps": ["12 in a layer", "2 layers", "24 cm³"], "graph": C432},
     "wedo": {"q": "Find the volume of this cuboid by counting layers.", "steps": ["10 in a layer", "3 layers", "30 cm³"], "graph": C523}},
    {"change": "columns.",
     "method": {"title": "Column by column", "steps": [["Look at the heights of the columns.", "3, 2, 1"], ["Add up one row of columns.", "3 + 2 + 1 = 6"], ["Multiply by the number of rows.", "2 rows: 12 cm³"]]},
     "ido": {"q": "Find the volume of this staircase made of 1 cm cubes.", "steps": ["3, 2, 1", "6 in a row", "12 cm³"], "graph": STAIR},
     "wedo": {"q": "Find the volume of this staircase made of 1 cm cubes.", "steps": ["1, 2, 3, 4", "10 in a row", "20 cm³"], "graph": STEP4}}],
   "cloze": {"text": "{Volume} is the amount of space a 3-D shape takes up. It is measured in {cubic} units, like cm³. To count cubes, count one {layer} and multiply by the number of layers.",
             "extra": ["Area", "square", "edge"]},
   "mcqs": [
    {"q": "A cuboid made of 1 cm cubes is 5 cubes long, 2 wide and 2 high. What is its volume?", "opts": ["20 cm³", "9 cm³", "10 cm³", "40 cm³"], "ans": "A",
     "why": ["✓ 10 per layer × 2", "Added the dimensions", "Only one layer", "Doubled twice"], "notes": ""},
    {"q": "Which unit is used for volume?", "opts": ["cm³", "cm²", "cm", "cm⁴"], "ans": "A",
     "why": ["✓ Cubic centimetres", "That's area", "That's length", "There's no such unit here"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Find the volume of this cuboid made of 1 cm cubes.",
     "lines": ["I can see 4 + 3 + 6 + ... cubes on the outside", "so the volume is 16 cm³"], "wrong": 1,
     "why": "Counting the cubes you can see misses the ones hidden inside and at the back. Count a layer (4 × 3 = 12) and multiply by the layers (2): 24 cm³.",
     "fix": ["One layer: 4 × 3 = 12 cubes", "2 layers: 24 cm³"],
     "graph": C432, "notes": "Build it with cubes and take it apart."}],
   "activity": {"title": "What is volume?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many cubes are in the top layer?", "a": "8"},
       {"q": "Use the diagram. How many layers are there?", "a": "2"},
       {"q": "Use the diagram. What is the volume of the cuboid?", "a": "16 cm³"}],
     "yellow": [
       {"q": "A cuboid made of 1 cm cubes is 5 cubes by 3 cubes by 2 cubes. What is its volume?", "a": "30 cm³"},
       {"q": "Each layer of a cuboid has 12 cubes, and there are 4 layers. What is its volume?", "a": "48 cm³"},
       {"q": "A shape is made of 15 one-centimetre cubes. What is its volume?", "a": "15 cm³"}],
     "red": [
       {"q": "A 3 by 3 by 3 cube is made of 1 cm cubes. The 8 corner cubes are removed. What is the volume now?", "a": "19 cm³"},
       {"q": "A cuboid made of 60 cubes has 12 cubes in its bottom layer. How many layers does it have?", "a": "5"},
       {"q": "A staircase has 4 columns of heights 1, 2, 3 and 4 cubes, and is 2 cubes deep. What is its volume?", "a": "20 cm³"}]},
    "graph": {"tier": "green", **C422}},
   "hinge": {"q": "A cuboid made of 1 cm cubes is 4 long, 3 wide and 3 high. What is its volume?", "opts": ["36 cm³", "10 cm³", "12 cm³", "48 cm³"], "ans": "A", "fs": "26",
    "why": ["✓ 12 × 3", "Added", "One layer", "Too many layers"], "notes": ""}},
  {"short": "Units", "title": "Hidden cubes and units", "los": "Objective 2", "sectionAnim": "units",
   "concept": {"title": "1, 2 or 3 dimensions",
    "points": ["Length has 1 dimension: cm. Area has 2 dimensions: cm² (squares). Volume has 3 dimensions: cm³ (cubes).",
               "In a drawing some cubes are hidden behind or underneath others. Work out what must be there.",
               "Different shapes can have the same volume: what matters is how many cubes."],
    "key": "cm → cm² → cm³: one more dimension each time.",
    "graph": STAIR,
    "notes": "Hidden: the back row and the cubes under the top ones."},
   "pairs": [
    {"change": "choosing units.",
     "method": {"title": "Which unit?", "steps": [["How many dimensions does it measure?", "the space inside a box: 3"], ["1 → cm, 2 → cm², 3 → cm³.", "3 dimensions"], ["Choose the unit.", "cm³"]]},
     "ido": {"q": "Which unit would you use for the space inside a box: cm, cm² or cm³?", "steps": ["Space: 3 dimensions", "Volume", "cm³"]},
     "wedo": {"q": "Which unit would you use for the amount of card needed to make the box: cm, cm² or cm³?", "steps": ["Card covers a surface: 2 dimensions", "Area", "cm²"]}},
    {"change": "hidden cubes.",
     "method": {"title": "Counting hidden cubes", "steps": [["Imagine the shape as a full cuboid.", "2 by 2 by 2 = 8"], ["Work out what's missing.", "1 corner cube"], ["Take it away.", "8 − 1 = 7 cm³"]]},
     "ido": {"q": "A 2 by 2 by 2 cube has one corner cube missing. What is its volume?", "steps": ["Full: 8", "1 missing", "7 cm³"], "graph": CUBE2C},
     "wedo": {"q": "A 3 by 3 by 3 cube has a tunnel straight through its middle. What is its volume?", "steps": ["Full: 27", "3 missing", "24 cm³"], "graph": TUN}},
    {"change": "same volume.",
     "method": {"title": "Different shapes, same volume", "steps": [["Find whole numbers that multiply to the volume.", "12"], ["Work systematically.", "12 × 1 × 1, 6 × 2 × 1, 4 × 3 × 1, 3 × 2 × 2"], ["Count them.", "4 cuboids"]]},
     "ido": {"q": "How many different cuboids can you make with 12 one-centimetre cubes?", "steps": ["Volume 12", "1×1×12, 1×2×6, 1×3×4, 2×2×3", "4"]},
     "wedo": {"q": "How many different cuboids can you make with 8 one-centimetre cubes?", "steps": ["Volume 8", "1×1×8, 1×2×4, 2×2×2", "3"]}}],
   "cloze": {"text": "Length is measured in cm, area in {cm²} and volume in {cm³}. Volume has {3} dimensions. Some cubes in a drawing are {hidden}, but they still count.",
             "extra": ["cm⁴", "2", "missing"]},
   "mcqs": [
    {"q": "Which unit would you use for the area of a field?", "opts": ["m²", "m", "m³", "cm³"], "ans": "A",
     "why": ["✓ 2 dimensions", "That's a length", "That's a volume", "That's a volume"], "notes": ""},
    {"q": "A 2 cm cube is built from 1 cm cubes. How many does it use?", "opts": ["8", "4", "6", "2"], "ans": "A",
     "why": ["✓ 2 × 2 × 2", "Only one layer", "That's the number of faces", "That's the edge"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "A 2 cm cube is built from 1 cm cubes. How many cubes are there?",
     "lines": ["2 cm cube means 2 cubes on each edge", "so it uses 2 × 2 = 4 cubes"], "wrong": 1,
     "why": "That's only one layer (an area). There are 2 layers: 2 × 2 × 2 = 8 cubes.",
     "fix": ["2 cubes on each edge", "2 × 2 × 2 = 8 cubes"],
     "graph": V(box(2, 2, 2)), "notes": "Volume needs all 3 dimensions."}],
   "activity": {"title": "Hidden cubes and units", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many cubes are in the tallest column?", "a": "3"},
       {"q": "Use the diagram. What is the volume of the staircase?", "a": "12 cm³"},
       {"q": "Use the diagram. How many more cubes would make it a 3 by 2 by 3 cuboid?", "a": "6"}],
     "yellow": [
       {"q": "Which unit would you use for the volume of a fish tank: cm, cm² or cm³?", "a": "cm³"},
       {"q": "A 2 cm cube is built from 1 cm cubes. How many cubes does it use?", "a": "8"},
       {"q": "How many different cuboids (with whole-number edges) have a volume of 12 cm³?", "a": "4"}],
     "red": [
       {"q": "A 3 by 3 by 3 cube has a tunnel straight through its middle (3 cubes removed). What is its volume?", "a": "24 cm³"},
       {"q": "How many 1 cm cubes make a 10 cm cube?", "a": "1000"},
       {"q": "A 4 cm cube is painted on the outside, then cut into 1 cm cubes. How many small cubes have no paint on them?", "a": "8"}]},
    "graph": {"tier": "green", **STAIR}},
   "problem": {"title": "Packing a box",
    "context": "A box is 6 cm long, 4 cm wide and 3 cm high. It is packed with 1 cm cubes.",
    "question": "(a) How many cubes fit in the bottom layer? (b) How many cubes fill the box? (c) How many 2 cm cubes would fit in the box?",
    "think": ["One layer: length × width.", "Then the number of layers.", "2 cm cubes: how many fit along each edge? (Only whole ones.)"],
    "graph": V(box(6, 4, 3)),
    "answer": ["(a) 6 × 4 = 24.", "(b) 24 × 3 = 72 cubes: 72 cm³.", "(c) 3 along × 2 across × 1 layer (3 ÷ 2 = 1.5, only 1 fits) = 6."],
    "notes": "(c): 72 ÷ 8 = 9 is wrong: the height only fits one 2 cm cube."},
   "hinge": {"q": "Which unit would you use for the amount of water a bottle holds?", "opts": ["cm³", "cm²", "cm", "kg"], "ans": "A", "fs": "26",
    "why": ["✓ Space: 3 dimensions", "That's area", "That's length", "That's mass"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. What is the volume of the cuboid?", "12 cm³",
        ["3 along", "× 2 rows = 6", "× 2 layers = 12 cm³"],
        tw("Use the diagram. What is the volume of the cuboid?", "18 cm³", ["3 along", "× 3 = 9", "× 2 = 18 cm³"], C332), C322),
   item("LO1", "Explain what volume means.", "The amount of space a 3-D shape takes up.",
        ["Space", "Taken up by a 3-D shape", "Measured in cubic units"],
        tw("Explain what 1 cm³ means.", "The volume of a cube with edges of 1 cm.", ["A cube", "1 cm edges", "1 cm³"])),
   item("LO2", "Which unit would you use for: (a) the length of a pencil, (b) the area of a page, (c) the volume of a box?", "(a) cm (b) cm² (c) cm³",
        ["1 dimension: cm", "2 dimensions: cm²", "3 dimensions: cm³"],
        tw("Which unit: (a) the height of a door, (b) the space in a fridge, (c) the area of a wall?", "(a) m (b) m³ or cm³ (c) m²", ["Length", "Volume", "Area"])),
   item("LO1", "A cuboid made of 1 cm cubes has 8 cubes in each layer and 3 layers. What is its volume?", "24 cm³",
        ["8 per layer", "3 layers", "24 cm³"],
        tw("A cuboid has 15 cubes in each layer and 2 layers. What is its volume?", "30 cm³", ["15", "× 2", "30 cm³"])),
   item("LO2", "Use the diagram. What is the volume of this shape made of 1 cm cubes?", "7 cm³",
        ["A 2 by 2 by 2 cube: 8", "1 corner missing", "7 cm³"],
        tw("Use the diagram. What is the volume of this L-shape made of 1 cm cubes?", "8 cm³", ["3 columns of 2 at the front", "1 column of 2 at the back", "8 cm³"], LSHP), CUBE2C)],
  "silver": [
   item("LO1", "Use the diagram. Find the volume of the staircase.", "20 cm³",
        ["Columns 1, 2, 3, 4", "10 in a row", "× 2 rows = 20 cm³"],
        tw("Use the diagram. Find the volume of the shape.", "10 cm³", ["A layer of 9", "+ 1 on top", "10 cm³"], PYR), STEP4),
   item("LO2", "List all the cuboids (whole-number edges) with a volume of 18 cm³.", "1×1×18, 1×2×9, 1×3×6, 2×3×3",
        ["Start with 1 × 1 × 18", "Then 1 × 2 × 9, 1 × 3 × 6", "2 × 3 × 3: 4 cuboids"],
        tw("List all the cuboids with a volume of 16 cm³.", "1×1×16, 1×2×8, 1×4×4, 2×2×4", ["1 × 1 × 16", "1 × 2 × 8, 1 × 4 × 4", "2 × 2 × 4"])),
   item("LO2", "How many 1 cm cubes make a 5 cm cube?", "125",
        ["5 × 5 = 25 in a layer", "5 layers", "125"],
        tw("How many 1 cm cubes make a 3 cm cube?", "27", ["9 in a layer", "3 layers", "27"])),
   item("LO1", "A cuboid of volume 36 cm³ is 4 cubes long and 3 cubes wide. How tall is it?", "3 cubes",
        ["One layer: 12", "36 ÷ 12", "3 layers"],
        tw("A cuboid of volume 40 cm³ is 5 long and 2 wide. How tall is it?", "4", ["10 per layer", "40 ÷ 10", "4"])),
   item("LO2", "Use the diagram. A tunnel goes straight through a 3 by 3 by 3 cube. What is its volume?", "24 cm³",
        ["Full cube 27", "Tunnel 3", "24 cm³"],
        tw("A 3 by 3 by 3 cube has two tunnels crossing through the middle (front to back and left to right). What is its volume?", "22 cm³", ["27 − 3 − 3", "+ 1: the centre was taken twice", "22 cm³"]), TUN)],
  "gold": [
   item("LO2", "A 3 cm cube is painted on the outside, then cut into 1 cm cubes. How many small cubes have exactly 2 painted faces?", "12",
        ["2 painted faces: on an edge, not a corner", "Each edge has 1 such cube", "12 edges: 12"],
        tw("For the same cube, how many have exactly 1 painted face?", "6", ["Middle of each face", "1 per face", "6"])),
   item("LO2", "How many cm³ are in 1 m³? Explain.", "1 000 000",
        ["1 m = 100 cm", "100 × 100 × 100", "1 000 000 cm³"],
        tw("How many mm³ are in 1 cm³?", "1000", ["1 cm = 10 mm", "10 × 10 × 10", "1000"])),
   item("LO1", "A cuboid's volume is 30 cm³. All its edges are whole numbers and none is 1 cm. What are its dimensions?", "2 cm by 3 cm by 5 cm",
        ["30 = 2 × 3 × 5", "Any other way uses a 1", "2 by 3 by 5"],
        tw("A cuboid's volume is 24 cm³ with no edge of 1 cm. Find all the possibilities.", "2×2×6, 2×3×4", ["24 = 2 × 2 × 6", "= 2 × 3 × 4", "2 cuboids"])),
   item("LO2", "Why is it wrong to say that 2 cm³ is a 2 cm cube?", "A 2 cm cube has a volume of 8 cm³; 2 cm³ is just 2 unit cubes.",
        ["2 cm cube: 2 × 2 × 2", "= 8 cm³", "2 cm³ is a different thing"],
        tw("Is a 3 cm square the same as 3 cm²?", "No: a 3 cm square has area 9 cm².", ["3 × 3", "= 9 cm²", "No"])),
   item("LO1", "A box 6 cm by 4 cm by 3 cm is filled with 2 cm cubes. How many fit, and how much space is left?", "6 cubes; 72 − 48 = 24 cm³ left",
        ["3 along, 2 across, 1 up = 6", "6 × 8 = 48 cm³", "72 − 48 = 24 cm³"],
        tw("A box 10 cm by 6 cm by 5 cm is filled with 2 cm cubes. How many fit?", "30", ["5 × 3 × 2", "= 30", "(5 ÷ 2 = 2.5: only 2 layers)"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A cuboid is 4 cubes by 2 cubes by 3 cubes. What is its volume?", "a": "24 cm³"},
           {"q": "Which unit: the space inside a room?", "a": "m³"}],
 "exitB": [{"q": "What does volume mean?", "a": "The amount of space a 3-D shape takes up"},
           {"q": "How many 1 cm cubes make a 2 cm cube?", "a": "8"}],
 "plenary": {"q": "How can you count the cubes in a cuboid quickly, without missing the hidden ones?",
   "follow": "Next lesson: volume of cuboids.",
   "graph": C432,
   "notes": "Count one layer (length × width), then multiply by the number of layers (height). Next lesson that becomes a formula."},
}
save(Ld, "u14-l9")
