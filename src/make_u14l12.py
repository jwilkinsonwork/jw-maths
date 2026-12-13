# Builds u14-l12.json: Year 8 Unit 14 Lesson 12, Volume and surface area
# L.O.1 understand the difference between volume and surface area; find both
# L.O.2 rearrange cubes to change the surface area; work systematically, conjecture, test and generalise (cubes)
import sys; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import voxels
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
def B(l, w, h, **o): return voxels(cells=box(l, w, h), **o)
def SA(l, w, h): return 2 * (l * w + l * h + w * h)
assert SA(3, 2, 2) == 32 and SA(4, 2, 1) == 28 and SA(4, 2, 2) == 40 and SA(5, 3, 2) == 62 and SA(1, 1, 12) == 50 and SA(1, 3, 4) == 38
assert SA(1, 1, 18) == 74 and SA(2, 3, 3) == 42 and SA(1, 1, 5) == SA(1, 2, 3) == 22 and SA(6, 2, 1) == 40 and SA(2, 3, 4) == 52 and SA(1, 4, 6) == 68
assert SA(4, 3, 1) == 38 and SA(3, 2, 1) == 22 and SA(5, 4, 2) == 76 and SA(6, 3, 2) == 72 and SA(4, 1, 2) == 28 and SA(5, 4, 3) == 94 and SA(4, 3, 4) == 80 and SA(1, 3, 3) == 30

Ld = {
 "id": "U14-L12", "unit": "Year 8 · Volume and surface area of prisms", "title": "Volume and surface area",
 "objectives": [
  {"n": "1", "short": "V or SA?", "head": "Volume or surface area?",
   "text": "I can explain the difference between volume and surface area, and find both for a cuboid.",
   "pos": "Understand the difference between volume and surface area", "cycle": "Part 1"},
  {"n": "2", "short": "Rearrange", "head": "Same volume, different surface area",
   "text": "I can rearrange cubes to change the surface area, working systematically, making conjectures and testing them.",
   "pos": "Experience manipulating shapes to change the volume and surface area; experience working systematically, conjecturing, testing hypotheses and generalising", "cycle": "Part 2"}],
 "timing": TIMING("volume or surface area?", "same volume, different surface area"), "pace": PACE,
 "resources": "12 or 24 multilink cubes per pair. Squared paper for recording. Exit ticket B slips.",
 "prereq": [
  {"title": "Volume of a cuboid", "remind": "length × width × height.", "eg": "3 × 2 × 2 = 12 cm³"},
  {"title": "Surface area of a cuboid", "remind": "Add the areas of the 6 faces: 3 pairs.", "eg": "2 × (6 + 6 + 4) = 32 cm²"},
  {"title": "Square and cube numbers", "remind": "n² = n × n; n³ = n × n × n.", "eg": "4² = 16, 4³ = 64"}],
 "explore": {"title": "rearrange the cubes",
  "intro": "A guided investigation, then free play. Drag the corner of the base and the height bar to make cuboids. The volume and the surface area update as you go, and every cuboid you make is recorded in the table.",
  "prompts": ["Which is the space inside, and which is the outside?", "Can two shapes have the same volume but different surface areas?", "Which cuboid has the smallest surface area? Why?", "What happens to the volume and surface area of a cube when you double its edges?"]},
 "keywords": [KW["volume"], KW["surface area"], KW["cube"], KW["conjecture"], KW["systematic"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L11 Volume of prisms", "q": "A prism has a cross-section of area 9 cm² and is 8 cm long. Find its volume.", "a": "72 cm³"},
  {"tag": "LAST WEEK · U14 L8 Cylinders", "q": "A cylinder has radius 2 cm and height 5 cm. Find its curved surface area in terms of π.", "a": "20π cm²"},
  {"tag": "LAST MONTH · U13 L4 Perimeter of compound shapes", "q": "A 2 cm by 1 cm rectangle is cut from one corner of a 6 cm square. Find the perimeter of the shape left.", "a": "24 cm"},
  {"tag": "LAST YEAR · Y7 U16 L4 Rule of four", "q": "4 pens cost £6. How much do 10 pens cost?", "a": "£15"}],
 "cycles": [
  {"short": "V or SA?", "title": "Volume or surface area?", "los": "Objective 1", "sectionAnim": "both",
   "concept": {"title": "Inside and outside",
    "points": ["Volume is the space inside a 3-D shape: count the cubes. Units: cm³.",
               "Surface area is the total area of all the faces: count the squares on the outside. Units: cm².",
               "For a cuboid: V = l × w × h and SA = 2(lw + lh + wh)."],
    "key": "Volume fills it; surface area wraps it.",
    "graph": B(3, 2, 2),
    "notes": "3 × 2 × 2 = 12 cm³. Faces 6, 6, 4 (twice each): 32 cm²."},
   "pairs": [
    {"change": "both at once.",
     "method": {"title": "Volume and surface area", "steps": [["Volume: multiply the dimensions.", "3 × 2 × 2 = 12 cm³"], ["Surface area: add the three different faces and double.", "2 × (6 + 6 + 4)"], ["Give both units.", "12 cm³ and 32 cm²"]]},
     "ido": {"q": "This cuboid is made of 1 cm cubes. Find its volume and its surface area.", "steps": ["V = 12 cm³", "2 × (6 + 6 + 4)", "SA = 32 cm²"], "graph": B(3, 2, 2)},
     "wedo": {"q": "This cuboid is made of 1 cm cubes. Find its volume and its surface area.", "steps": ["V = 8 cm³", "2 × (8 + 4 + 2)", "SA = 28 cm²"], "graph": B(4, 2, 1)}},
    {"change": "which one?",
     "method": {"title": "Volume or surface area?", "steps": [["Is it about the inside or the outside?", "paint goes on the outside"], ["Outside: surface area, in cm².", "surface area"], ["Inside: volume, in cm³.", "sand fills the inside"]]},
     "ido": {"q": "You paint a box. Do you need its volume or its surface area?", "steps": ["Paint covers the outside", "Surface area", "cm²"]},
     "wedo": {"q": "You fill a box with sand. Do you need its volume or its surface area?", "steps": ["Sand fills the inside", "Volume", "cm³"]}},
    {"change": "a cube.",
     "method": {"title": "A cube", "steps": [["Volume: edge × edge × edge.", "3³ = 27 cm³"], ["One face: edge × edge.", "3² = 9 cm²"], ["Surface area: 6 faces.", "6 × 9 = 54 cm²"]]},
     "ido": {"q": "Find the volume and the surface area of a 3 cm cube.", "steps": ["27 cm³", "One face 9 cm²", "54 cm²"], "graph": B(3, 3, 3)},
     "wedo": {"q": "Find the volume and the surface area of a 5 cm cube.", "steps": ["125 cm³", "One face 25 cm²", "150 cm²"]}}],
   "cloze": {"text": "{Volume} measures the space inside a 3-D shape, in cm³. {Surface} area measures the total area of all its faces, in {cm²}.",
             "extra": ["Perimeter", "Edge", "cm"]},
   "mcqs": [
    {"q": "What are the volume and the surface area of a 2 cm cube?", "opts": ["8 cm³ and 24 cm²", "6 cm³ and 8 cm²", "8 cm² and 24 cm³", "24 cm³ and 8 cm²"], "ans": "A",
     "why": ["✓ 2³ and 6 × 2²", "Added, and mixed them up", "The units are swapped", "Swapped round"], "notes": ""},
    {"q": "You wrap a present in paper. Which do you need to know?", "opts": ["The surface area", "The volume", "The perimeter", "The height only"], "ans": "A",
     "why": ["✓ The paper covers the outside", "That's the space inside", "That's the distance round a flat shape", "Not enough"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "Find the volume and surface area of a 4 cm cube.",
     "lines": ["V = 4 × 4 × 4 = 64 cm³", "SA = 4 × 4 × 4 = 64 cm²"], "wrong": 1,
     "why": "Surface area adds the areas of the 6 faces. One face is 4 × 4 = 16 cm², so SA = 6 × 16 = 96 cm².",
     "fix": ["One face: 4 × 4 = 16 cm²", "6 faces: 96 cm²"],
     "graph": B(4, 4, 4), "notes": "The only cube where the two numbers match is the 6 cm cube: 216 and 216."}],
   "activity": {"title": "Volume or surface area?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The cuboid is made of 1 cm cubes. What is its volume?", "a": "16 cm³"},
       {"q": "Use the diagram. How many squares are on the top face?", "a": "8"},
       {"q": "Use the diagram. What is its surface area?", "a": "40 cm²"}],
     "yellow": [
       {"q": "A cuboid is 5 cm by 3 cm by 2 cm. Find its volume and its surface area.", "a": "30 cm³ and 62 cm²"},
       {"q": "A cube has edges of 4 cm. Find its volume and its surface area.", "a": "64 cm³ and 96 cm²"},
       {"q": "Which unit would you use for the amount of card needed to make a box: cm² or cm³?", "a": "cm²"}],
     "red": [
       {"q": "Find the volume and surface area of a 6 cm cube. What do you notice?", "a": "216 cm³ and 216 cm²: the same number, but different units"},
       {"q": "A cube has a surface area of 150 cm². Find its volume.", "a": "125 cm³"},
       {"q": "A cuboid has a volume of 24 cm³. It is 4 cm long and 3 cm wide. Find its surface area.", "a": "52 cm²"}]},
    "graph": {"tier": "green", **B(4, 2, 2)}},
   "hinge": {"q": "A cuboid is 4 cm by 3 cm by 1 cm. What is its surface area?", "opts": ["38 cm²", "12 cm²", "19 cm²", "12 cm³"], "ans": "A", "fs": "26",
    "why": ["✓ 2 × (12 + 4 + 3)", "That's the volume", "Forgot to double", "That's the volume, and the wrong question"], "notes": ""}},
  {"short": "Rearrange", "title": "Same volume, different surface area", "los": "Objective 2", "sectionAnim": "rearrange",
   "concept": {"title": "Rearranging cubes",
    "points": ["Shapes with the same volume can have different surface areas: rearranging the cubes hides or shows more faces.",
               "Work systematically: list every cuboid for a volume in order, then find each surface area.",
               "Conjecture, then test: the more cube-like the cuboid, the smaller its surface area."],
    "key": "Same volume does not mean the same surface area.",
    "graph": B(6, 2, 1),
    "notes": "12 cubes: 1×1×12 SA 50; 1×2×6 SA 40; 1×3×4 SA 38; 2×2×3 SA 32."},
   "pairs": [
    {"change": "a systematic list.",
     "method": {"title": "Working systematically", "steps": [["List every cuboid, smallest edge first.", "1×1×12, 1×2×6, 1×3×4, 2×2×3"], ["Find each surface area.", "50, 40, 38, 32"], ["Compare.", "2 × 2 × 3 is the smallest"]]},
     "ido": {"q": "12 one-centimetre cubes are made into a cuboid. Which cuboid has the smallest surface area?", "steps": ["4 cuboids", "SA 50, 40, 38, 32", "2 × 2 × 3: 32 cm²"], "graph": B(3, 2, 2)},
     "wedo": {"q": "8 one-centimetre cubes are made into a cuboid. Which cuboid has the smallest surface area?", "steps": ["1×1×8, 1×2×4, 2×2×2", "SA 34, 28, 24", "2 × 2 × 2: 24 cm²"], "graph": B(2, 2, 2)}},
    {"change": "conjecture and test.",
     "method": {"title": "Conjecture and test", "steps": [["Make a conjecture.", "long and thin → bigger SA"], ["Test it with a new example.", "18 cubes: 1×1×18 → 74; 2×3×3 → 42"], ["Decide.", "supported (not proved)"]]},
     "ido": {"q": "Test this conjecture with 18 cubes: 'a long thin cuboid has a bigger surface area than a chunky one'.", "steps": ["1×1×18: 74 cm²", "2×3×3: 42 cm²", "Supported"]},
     "wedo": {"q": "Test this conjecture: 'cuboids with the same surface area have the same volume'. Try 1×1×5 and 1×2×3.", "steps": ["SA: 22 and 22", "V: 5 and 6", "False: one counterexample is enough"]}},
    {"change": "generalising.",
     "method": {"title": "Generalising: cubes", "steps": [["Find V and SA for edges 1, 2, 3.", "V 1, 8, 27; SA 6, 24, 54"], ["Look for the rule.", "V = n³, SA = 6n²"], ["Use it.", "n = 10: V = 1000, SA = 600"]]},
     "ido": {"q": "Find the volume and surface area of a 10 cm cube.", "steps": ["V = 10³", "SA = 6 × 10²", "1000 cm³ and 600 cm²"]},
     "wedo": {"q": "Find the volume and surface area of a 7 cm cube.", "steps": ["V = 7³", "SA = 6 × 7²", "343 cm³ and 294 cm²"]}}],
   "cloze": {"text": "Shapes with the same {volume} can have different surface areas. Working {systematically} means listing every possibility in order. A cube with edge n has surface area 6n² and volume {n³}.",
             "extra": ["perimeter", "randomly", "3n"]},
   "mcqs": [
    {"q": "Which cuboid made of 16 one-centimetre cubes has the smallest surface area?", "opts": ["2 × 2 × 4", "1 × 1 × 16", "1 × 2 × 8", "1 × 4 × 4"], "ans": "A",
     "why": ["✓ 40 cm²: the most cube-like", "66 cm²", "52 cm²", "48 cm²"], "notes": ""},
    {"q": "A cube's edges are doubled. What happens to its surface area?", "opts": ["× 4", "× 2", "× 8", "× 6"], "ans": "A",
     "why": ["✓ Each face is 2 × 2 = 4 times as big", "Only the edges double", "That's the volume", "There are 6 faces, but each is × 4"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "Do cuboids with the same volume always have the same surface area?",
     "lines": ["They use the same cubes, so the same outside", "so yes, always the same"], "wrong": 0,
     "why": "Rearranging the cubes changes how many faces are hidden against each other. 1 × 1 × 12 has SA 50 cm²; 2 × 2 × 3 has SA 32 cm².",
     "fix": ["1 × 1 × 12: SA 50 cm²", "2 × 2 × 3: SA 32 cm²: different"],
     "graph": B(6, 2, 1), "notes": "A counterexample disproves a conjecture."}],
   "activity": {"title": "Same volume, different surface area", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The cube is made of 1 cm cubes. What is its volume?", "a": "8 cm³"},
       {"q": "Use the diagram. What is its surface area?", "a": "24 cm²"},
       {"q": "The cubes are rearranged into a 1 by 1 by 8 line. What is its surface area?", "a": "34 cm²"}],
     "yellow": [
       {"q": "List all the cuboids made of 18 one-centimetre cubes. What is the smallest surface area?", "a": "42 cm² (2 × 3 × 3)"},
       {"q": "Which has the bigger surface area, a 1 × 1 × 12 cuboid or a 2 × 2 × 3 cuboid? By how much?", "a": "1 × 1 × 12, by 18 cm²"},
       {"q": "A cube has edges of 10 cm. Find its surface area.", "a": "600 cm²"}],
     "red": [
       {"q": "A cube's edges are tripled. How many times bigger is its surface area?", "a": "9"},
       {"q": "A cube's edges are tripled. How many times bigger is its volume?", "a": "27"},
       {"q": "Two cuboids are made of 24 cubes: 2 × 3 × 4 and 1 × 4 × 6. Find the difference between their surface areas.", "a": "16 cm²"}]},
    "graph": {"tier": "green", **B(2, 2, 2)}},
   "problem": {"title": "Sugar cube boxes",
    "context": "A company packs 24 sugar cubes, each 1 cm, into a cuboid box with no gaps. Card costs money, so they want the box with the smallest surface area.",
    "question": "(a) How many different boxes are possible? (b) Which box uses the least card? (c) How much card does it use?",
    "think": ["Work systematically: smallest edge first.", "Find the surface area of each.", "Which one is the most cube-like?"],
    "graph": B(4, 3, 2),
    "answer": ["(a) 6: 1×1×24, 1×2×12, 1×3×8, 1×4×6, 2×2×6, 2×3×4.", "(b) 2 × 3 × 4.", "(c) 2 × (6 + 8 + 12) = 52 cm²."],
    "notes": "The surface areas are 98, 76, 70, 68, 56 and 52: the more cube-like, the less card."},
   "hinge": {"q": "8 one-centimetre cubes make a cuboid. Which arrangement has the smallest surface area?", "opts": ["2 × 2 × 2", "1 × 1 × 8", "1 × 2 × 4", "They are all the same"], "ans": "A", "fs": "26",
    "why": ["✓ 24 cm²: a cube", "34 cm²", "28 cm²", "Same volume, but not the same surface area"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the volume and surface area of the cuboid made of 1 cm cubes.", "6 cm³ and 22 cm²",
        ["V = 3 × 2 × 1 = 6 cm³", "SA = 2 × (6 + 3 + 2)", "22 cm²"],
        tw("Use the diagram. Find the volume and surface area.", "12 cm³ and 32 cm²", ["V = 12 cm³", "2 × (4 + 6 + 6)", "32 cm²"], B(2, 2, 3)), B(3, 2, 1)),
   item("LO1", "Explain the difference between volume and surface area.", "Volume is the space inside (cm³); surface area is the total area of the faces (cm²).",
        ["Volume: inside", "Surface area: outside faces", "Different units: cm³ and cm²"],
        tw("You wallpaper a room. Do you need the volume or the surface area? Explain.", "Surface area: the paper covers the walls.", ["Paper covers", "the outside of the space", "Surface area"])),
   item("LO1", "A cube has edges of 3 cm. Find its volume and surface area.", "27 cm³ and 54 cm²",
        ["V = 3³ = 27", "One face 9", "SA = 6 × 9 = 54"],
        tw("A cube has edges of 5 cm. Find its volume and surface area.", "125 cm³ and 150 cm²", ["5³ = 125", "One face 25", "6 × 25 = 150"])),
   item("LO2", "List all the cuboids that can be made from 6 one-centimetre cubes.", "1 × 1 × 6 and 1 × 2 × 3",
        ["Smallest edge first", "1 × 1 × 6", "1 × 2 × 3"],
        tw("List all the cuboids that can be made from 10 cubes.", "1 × 1 × 10 and 1 × 2 × 5", ["1 × 1 × 10", "1 × 2 × 5", "2 cuboids"])),
   item("LO1", "Find the surface area of a cuboid 5 cm by 4 cm by 2 cm.", "76 cm²",
        ["Faces: 20, 10, 8", "Add: 38", "× 2 = 76 cm²"],
        tw("Find the surface area of a cuboid 6 cm by 3 cm by 2 cm.", "72 cm²", ["Faces 18, 12, 6", "36", "72 cm²"]))],
  "silver": [
   item("LO2", "Use the diagram. The cubes are rearranged into a 2 by 2 by 3 cuboid. Does the surface area go up or down? By how much?", "Down by 8 cm² (40 → 32)",
        ["Now: 2 × (12 + 6 + 2) = 40", "2 × 2 × 3: 32", "Down 8 cm²"],
        tw("Use the diagram. The cubes are rearranged into a 2 by 2 by 2 cube. Up or down, by how much?", "Down by 4 cm² (28 → 24)", ["Now 28", "Cube 24", "Down 4"], B(4, 1, 2)), B(6, 2, 1)),
   item("LO2", "Find the cuboid made of 18 one-centimetre cubes with the smallest surface area.", "2 × 3 × 3: 42 cm²",
        ["1×1×18, 1×2×9, 1×3×6, 2×3×3", "SA 74, 58, 54, 42", "2 × 3 × 3"],
        tw("Find the cuboid made of 27 cubes with the smallest surface area.", "3 × 3 × 3: 54 cm²", ["Most cube-like", "3 × 3 × 3", "54 cm²"])),
   item("LO1", "A cube has a surface area of 96 cm². Find its volume.", "64 cm³",
        ["One face: 96 ÷ 6 = 16", "Edge 4 cm", "4³ = 64 cm³"],
        tw("A cube has a surface area of 216 cm². Find its volume.", "216 cm³", ["216 ÷ 6 = 36", "Edge 6", "216 cm³"])),
   item("LO2", "Ella's conjecture: 'doubling every edge of a cuboid doubles its surface area'. Test it with a 1 × 2 × 3 cuboid.", "False: 22 cm² → 88 cm², × 4",
        ["1 × 2 × 3: SA 22", "2 × 4 × 6: SA 88", "× 4, not × 2"],
        tw("Test: 'doubling every edge doubles the volume'. Use 1 × 2 × 3.", "False: 6 → 48, × 8", ["V 6", "V 48", "× 8"])),
   item("LO2", "Find two cuboids with the same surface area but different volumes.", "1 × 1 × 5 and 1 × 2 × 3 (both 22 cm²; 5 and 6 cm³)",
        ["Try small cuboids", "1 × 1 × 5: SA 22, V 5", "1 × 2 × 3: SA 22, V 6"],
        tw("Show that 1 × 1 × 7 and 1 × 3 × 3 have the same surface area. Which has the bigger volume?", "Both 30 cm²; 1 × 3 × 3 (9 cm³ vs 7 cm³)", ["2 × (1 + 7 + 7) = 30", "2 × (3 + 3 + 9) = 30", "9 > 7"]))],
  "gold": [
   item("LO2", "A cube has edge n. Write formulas for its volume and surface area. For which n are the two numbers equal?", "V = n³, SA = 6n²; n = 6",
        ["V = n³", "SA = 6n²", "n³ = 6n² when n = 6"],
        tw("For which n is the cube's surface area number twice its volume number?", "n = 3 (54 and 27)", ["6n² = 2n³", "n = 3", "54 = 2 × 27"])),
   item("LO2", "A 3 cm cube is cut into 1 cm cubes. By how much does the total surface area increase?", "108 cm²",
        ["Before: 54 cm²", "After: 27 × 6 = 162 cm²", "Increase 108 cm²"],
        tw("A 2 cm cube is cut into 1 cm cubes. By how much does the surface area increase?", "24 cm²", ["Before 24", "After 8 × 6 = 48", "24 cm²"])),
   item("LO2", "n one-centimetre cubes are joined in a straight line. Find a formula for the surface area.", "4n + 2",
        ["4 long faces of n squares", "+ 2 end squares", "4n + 2"],
        tw("Use 4n + 2 for 20 cubes in a line.", "82 cm²", ["4 × 20", "+ 2", "82 cm²"])),
   item("LO1", "A cuboid has a volume of 60 cm³ and a base 5 cm by 4 cm. Find its surface area.", "94 cm²",
        ["Height: 60 ÷ 20 = 3", "Faces 20, 15, 12", "2 × 47 = 94 cm²"],
        tw("A cuboid has a volume of 48 cm³ and a base 4 cm by 3 cm. Find its surface area.", "80 cm²", ["h = 4", "Faces 12, 16, 12", "80 cm²"])),
   item("LO2", "Two 1 cm cubes are stuck together face to face. Find the surface area of the new shape and explain.", "10 cm²: 12 squares, but the 2 touching faces are hidden.",
        ["Two cubes: 12 squares", "2 faces are hidden", "10 cm²"],
        tw("Three 1 cm cubes make an L-shape. Find its surface area.", "14 cm²", ["18 squares", "2 joins hide 4", "14 cm²"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Find the volume and surface area of a cuboid 4 cm by 3 cm by 2 cm.", "a": "24 cm³ and 52 cm²"},
           {"q": "Which cuboid made of 8 cubes has the smallest surface area?", "a": "2 × 2 × 2 (24 cm²)"}],
 "exitB": [{"q": "Explain the difference between volume and surface area.", "a": "Volume: space inside (cm³); surface area: area of the faces (cm²)"},
           {"q": "Do cuboids with the same volume always have the same surface area? Give an example.", "a": "No: 1 × 1 × 12 has 50 cm², 2 × 2 × 3 has 32 cm²"}],
 "plenary": {"q": "Why does a cat curl up into a ball when it's cold?",
   "follow": "End of Unit 14: the unit test is next.",
   "graph": B(2, 2, 2),
   "notes": "Same volume, smaller surface area: less skin exposed, so less heat lost. The most compact shape has the least surface area."},
}
save(Ld, "u14-l12")
