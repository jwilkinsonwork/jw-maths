# Builds u14-l1.json: Year 8 Unit 14 Lesson 1, Faces, edges and vertices
# L.O.1 identify and count faces, edges and vertices from 2-D drawings of 3-D shapes
# L.O.2 the shapes of the faces; patterns for prisms and pyramids; justify with F + V − E = 2
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cuboid, prism, pyramid, nprism, npyramid
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t

TRI = [[0, 0], [4, 0], [2, 3]]
CUB = cuboid(5, 3, 2.5, labs=False)
TRIP = prism(TRI, 6)
SQP = npyramid(4, 2.4, 3.2)
TET = npyramid(3, 2.4, 3.0)
PENTP = nprism(5, 2, 4)
HEXP = nprism(6, 2, 4)
PENTPY = npyramid(5, 2.4, 3.2)
SQP_HL = npyramid(4, 2.4, 3.2, hf=[2])

Ld = {
 "id": "U14-L1", "unit": "Year 8 · Volume and surface area of prisms", "title": "Faces, edges and vertices",
 "objectives": [
  {"n": "1", "short": "Counting", "head": "Faces, edges and vertices",
   "text": "I can identify and count the faces, edges and vertices of a 3-D shape from a 2-D drawing, including the ones I can't see.",
   "pos": "Experience visualising 3-D shapes from 2-D representations; be able to identify faces, edges and vertices from a 2-D representation of a 3-D shape; experience using vocabulary including face, edge, vertex/vertices", "cycle": "Part 1"},
  {"n": "2", "short": "Reasoning", "head": "Faces and patterns",
   "text": "I can describe the shapes of the faces, spot patterns for prisms and pyramids, and justify my counts.",
   "pos": "Experience justifying and explaining their reasoning; experience visualising 3-D shapes from 2-D representations", "cycle": "Part 2"}],
 "timing": TIMING("faces, edges and vertices", "faces and patterns"), "pace": PACE,
 "resources": "A set of solid shapes (or boxes, tins and dice) to pass round. Exit ticket B slips.",
 "prereq": [
  {"title": "2-D shapes", "remind": "Triangles, squares, rectangles, pentagons and hexagons have 3, 4, 4, 5 and 6 sides.", "eg": "a hexagon has 6 sides"},
  {"title": "Parallel lines", "remind": "Parallel lines stay the same distance apart and never meet.", "eg": "the opposite sides of a rectangle"},
  {"title": "Counting systematically", "remind": "Count in an order so you don't miss any or count any twice.", "eg": "top, bottom, then round the sides"}],
 "explore": {"title": "turning solids round",
  "intro": "A guided investigation, then free play. Drag to turn the shape round. Tap the faces, edges or vertices to count them: you'll have to turn the shape to find the hidden ones.",
  "prompts": ["How many faces, edges and vertices does a cuboid have? How did you make sure you didn't miss any?", "Why are some edges drawn dashed?", "What do you notice about faces + vertices − edges?", "Can you predict the counts for a shape before you count?"]},
 "keywords": [KW["face"], KW["edge"], KW["vertex"], KW["prism"], KW["pyramid"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L8 Area and perimeter of compound shapes (2)", "q": "A track has straights of 80 m and bends of diameter 60 m. Find the length of a lap to 1 d.p.", "a": "348.5 m"},
  {"tag": "LAST WEEK · U13 L5 Area of circles", "q": "A circle has radius 3 cm. Find its area to 1 d.p.", "a": "28.3 cm²"},
  {"tag": "LAST MONTH · U12 L1 Introduction to bearings", "q": "What is the bearing of due west?", "a": "270°"},
  {"tag": "LAST YEAR · Y7 U15 L5 Dividing fractions by integers", "q": "Work out 4/5 ÷ 2. Give your answer as a fraction.", "a": "2/5"}],
 "cycles": [
  {"short": "Counting", "title": "Faces, edges and vertices", "los": "Objective 1", "sectionAnim": "fev",
   "concept": {"title": "Flat faces, straight edges, pointy vertices",
    "points": ["A face is a flat surface. An edge is a line where two faces meet. A vertex is a corner where edges meet (more than one: vertices).",
               "In a drawing, the dashed lines are edges at the back that you can't see. They still count.",
               "Count systematically: the top, then the bottom, then round the sides."],
    "key": "Faces are flat, edges are lines, vertices are corners.",
    "graph": cuboid(5, 3, 2.5, labs=False),
    "notes": "A cuboid: 6 faces, 12 edges, 8 vertices. Three edges and one vertex are hidden at the back."},
   "pairs": [
    {"change": "a cuboid and a prism.",
     "method": {"title": "Counting a cuboid", "steps": [["Faces: top, bottom, front, back, left, right.", "6 faces"], ["Edges: 4 on top, 4 on the bottom, 4 up the sides.", "12 edges"], ["Vertices: 4 on top, 4 on the bottom.", "8 vertices"]]},
     "ido": {"q": "How many faces, edges and vertices does this cuboid have?", "steps": ["6 faces", "12 edges", "8 vertices"], "graph": CUB},
     "wedo": {"q": "How many faces, edges and vertices does this triangular prism have?", "steps": ["2 triangles + 3 rectangles = 5 faces", "3 + 3 + 3 = 9 edges", "3 + 3 = 6 vertices"], "graph": TRIP}},
    {"change": "a pyramid.",
     "method": {"title": "Counting a pyramid", "steps": [["Faces: the base and the triangles.", "1 + 4 = 5 faces"], ["Edges: round the base, then up to the apex.", "4 + 4 = 8 edges"], ["Vertices: the base corners and the apex.", "4 + 1 = 5 vertices"]]},
     "ido": {"q": "How many faces, edges and vertices does this square-based pyramid have?", "steps": ["1 + 4 = 5 faces", "4 + 4 = 8 edges", "4 + 1 = 5 vertices"], "graph": SQP},
     "wedo": {"q": "How many faces, edges and vertices does this triangular-based pyramid have?", "steps": ["1 + 3 = 4 faces", "3 + 3 = 6 edges", "3 + 1 = 4 vertices"], "graph": TET}},
    {"change": "a bigger prism.",
     "method": {"title": "Counting a pentagonal prism", "steps": [["Faces: the two ends and a rectangle for each side.", "2 + 5 = 7 faces"], ["Edges: round each end, then one joining each pair of corners.", "5 + 5 + 5 = 15 edges"], ["Vertices: the corners of each end.", "5 + 5 = 10 vertices"]]},
     "ido": {"q": "How many faces, edges and vertices does this pentagonal prism have?", "steps": ["2 + 5 = 7 faces", "5 + 5 + 5 = 15 edges", "5 + 5 = 10 vertices"], "graph": PENTP},
     "wedo": {"q": "How many faces, edges and vertices does this hexagonal prism have?", "steps": ["2 + 6 = 8 faces", "6 + 6 + 6 = 18 edges", "6 + 6 = 12 vertices"], "graph": HEXP}}],
   "cloze": {"text": "A {face} is a flat surface. An {edge} is where two faces meet. A {vertex} is a corner. Dashed lines show edges you can't {see}, and they still count.",
             "extra": ["side", "point", "draw"]},
   "mcqs": [
    {"q": "How many edges does a cuboid have?", "opts": ["12", "8", "6", "9"], "ans": "A",
     "why": ["✓ 4 on top, 4 on the bottom, 4 up the sides", "That's the vertices", "That's the faces", "Only the edges you can see in a drawing"], "notes": ""},
    {"q": "Which of these is NOT a face of a square-based pyramid?", "opts": ["A rectangle", "A square", "A triangle", "None: they're all faces"], "ans": "A",
     "why": ["✓ Its faces are one square and four triangles", "The base is a square", "The four sloping faces are triangles", "A square-based pyramid has no rectangles"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "How many edges does a cuboid have?",
     "lines": ["I can see 9 lines in the drawing", "so a cuboid has 9 edges"], "wrong": 1,
     "why": "The dashed lines are edges at the back. There are 3 of them, so the cuboid has 9 + 3 = 12 edges.",
     "fix": ["I can see 9 solid lines and 3 dashed lines in the drawing", "so a cuboid has 12 edges"],
     "graph": CUB, "notes": "A real box has 12 edges whichever way you look at it."}],
   "activity": {"title": "Faces, edges and vertices", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many faces does this pentagonal-based pyramid have?", "a": "6"},
       {"q": "Use the diagram. How many edges does it have?", "a": "10"},
       {"q": "Use the diagram. How many vertices does it have?", "a": "6"}],
     "yellow": [
       {"q": "How many faces does a cube have?", "a": "6"},
       {"q": "How many edges does a square-based pyramid have?", "a": "8"},
       {"q": "How many vertices does a hexagonal prism have?", "a": "12"}],
     "red": [
       {"q": "A prism has 7 faces. How many edges does it have?", "a": "15"},
       {"q": "A pyramid has 10 edges. How many vertices does it have?", "a": "6"},
       {"q": "Two identical square-based pyramids are stuck together on their square faces. How many faces does the new shape have?", "a": "8"}]},
    "graph": {"tier": "green", **PENTPY}},
   "hinge": {"q": "How many edges does a triangular prism have?", "opts": ["9", "6", "5", "12"], "ans": "A", "fs": "26",
    "why": ["✓ 3 on each end + 3 joining them", "That's the vertices", "That's the faces", "That's a cuboid"], "notes": "Count the ends, then the edges joining them."}},
  {"short": "Reasoning", "title": "Faces and patterns", "los": "Objective 2", "sectionAnim": "patterns",
   "concept": {"title": "Prisms and pyramids follow patterns",
    "points": ["A prism has two identical end faces joined by rectangles. A pyramid has a base, and triangles that meet at the apex.",
               "A prism whose ends have n sides has n + 2 faces, 3n edges and 2n vertices. A pyramid on an n-sided base has n + 1 faces, 2n edges and n + 1 vertices.",
               "For all of these shapes, faces + vertices − edges = 2. Use it to check a count, or to find a missing one."],
    "key": "F + V − E = 2",
    "graph": HEXP,
    "notes": "Hexagonal prism: 8 + 12 − 18 = 2."},
   "pairs": [
    {"change": "naming the faces.",
     "method": {"title": "The shapes of the faces", "steps": [["The end faces of a prism are its cross-section.", "a triangular prism: 2 triangles"], ["The faces joining the ends are rectangles.", "3 rectangles"], ["Check the total.", "2 + 3 = 5 faces"]]},
     "ido": {"q": "Describe the faces of a triangular prism.", "steps": ["2 triangles", "3 rectangles", "2 + 3 = 5 faces"], "graph": TRIP},
     "wedo": {"q": "Describe the faces of a pentagonal prism.", "steps": ["2 pentagons", "5 rectangles", "2 + 5 = 7 faces"], "graph": PENTP}},
    {"change": "a prism you can't draw.",
     "method": {"title": "Prism patterns", "steps": [["Faces: 2 ends + one rectangle per side.", "8 + 2 = 10 faces"], ["Edges: n round each end, n joining them.", "3 × 8 = 24 edges"], ["Vertices: n on each end.", "2 × 8 = 16 vertices"]]},
     "ido": {"q": "An octagonal prism has ends with 8 sides. How many faces, edges and vertices does it have?", "steps": ["8 + 2 = 10 faces", "3 × 8 = 24 edges", "2 × 8 = 16 vertices"]},
     "wedo": {"q": "A decagonal prism has ends with 10 sides. How many faces, edges and vertices does it have?", "steps": ["10 + 2 = 12 faces", "3 × 10 = 30 edges", "2 × 10 = 20 vertices"]}},
    {"change": "the F + V − E check.",
     "method": {"title": "Using F + V − E = 2", "steps": [["Write the rule.", "F + V − E = 2"], ["Put in what you know.", "8 + 12 − E = 2"], ["Solve.", "E = 18"]]},
     "ido": {"q": "A solid has 8 faces and 12 vertices. How many edges does it have?", "steps": ["F + V − E = 2", "8 + 12 − E = 2", "E = 18"]},
     "wedo": {"q": "A solid has 7 faces and 10 vertices. How many edges does it have?", "steps": ["F + V − E = 2", "7 + 10 − E = 2", "E = 15"]}}],
   "cloze": {"text": "A {prism} has two identical ends joined by rectangles. A {pyramid} has a base and triangles that meet at the {apex}. For these shapes, faces + vertices − edges = {2}.",
             "extra": ["cube", "edge", "0"]},
   "mcqs": [
    {"q": "A prism has ends with 7 sides. How many edges does it have?", "opts": ["21", "14", "9", "7"], "ans": "A",
     "why": ["✓ 3 × 7", "That's the vertices", "That's the faces", "Only one end's edges"], "notes": "3n edges."},
    {"q": "A solid has 6 faces and 8 vertices. How many edges?", "opts": ["12", "14", "2", "16"], "ans": "A",
     "why": ["✓ 6 + 8 − E = 2", "Added 6 + 8", "That's F + V − E", "Doubled the vertices"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "How many faces does a square-based pyramid have?",
     "lines": ["the sloping faces are 4 triangles", "so it has 4 faces"], "wrong": 1,
     "why": "The square base is a face too. A square-based pyramid has 4 + 1 = 5 faces.",
     "fix": ["the sloping faces are 4 triangles", "plus the square base: 5 faces"],
     "graph": SQP, "notes": "Turn it over: the bottom is a face."}],
   "activity": {"title": "Faces and patterns", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What shape is the blue face?", "a": "Triangle"},
       {"q": "Use the diagram. How many triangular faces are there?", "a": "4"},
       {"q": "Use the diagram. How many faces are there altogether?", "a": "5"}],
     "yellow": [
       {"q": "How many rectangular faces does a hexagonal prism have?", "a": "6"},
       {"q": "What shape are the two end faces of a pentagonal prism?", "a": "Pentagons"},
       {"q": "An octagonal prism has ends with 8 sides. How many edges does it have?", "a": "24"}],
     "red": [
       {"q": "A prism has 30 edges. How many faces does it have?", "a": "12"},
       {"q": "A pyramid has 7 faces. What shape is its base?", "a": "Hexagon"},
       {"q": "A solid has 6 faces and 8 vertices. Use F + V − E = 2 to find how many edges it has.", "a": "12"}]},
    "graph": {"tier": "green", **SQP_HL}},
   "problem": {"title": "Straws and modelling clay",
    "context": "Zara builds the frame of a pentagonal prism. Each edge is a straw and each vertex is a ball of modelling clay.",
    "question": "(a) How many straws does she need? (b) How many balls of clay does she need? (c) Next she builds a hexagonal-based pyramid. How many fewer straws does it need than the prism?",
    "think": ["Edges: round each pentagon, plus one joining each pair of corners.", "Vertices: the corners of the two pentagons.", "A pyramid on an n-sided base has 2n edges."],
    "graph": PENTP,
    "answer": ["(a) 5 + 5 + 5 = 15 straws.", "(b) 5 + 5 = 10 balls.", "(c) 6 + 6 = 12 straws: 3 fewer."],
    "notes": "Check (a) and (b) with F + V − E: 7 + 10 − 15 = 2."},
   "hinge": {"q": "A pyramid has a base with 6 sides. How many vertices does it have?", "opts": ["7", "6", "12", "8"], "ans": "A", "fs": "26",
    "why": ["✓ 6 base corners + the apex", "Forgot the apex", "That's the edges", "That's a hexagonal prism's faces"], "notes": "n + 1 vertices."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. How many faces, edges and vertices does the shape have?", "5 faces, 9 edges, 6 vertices",
        ["2 triangles + 3 rectangles = 5 faces", "3 + 3 + 3 = 9 edges", "3 + 3 = 6 vertices"],
        tw("Use the diagram. How many faces, edges and vertices does the shape have?", "6 faces, 12 edges, 8 vertices", ["6 faces", "4 + 4 + 4 = 12 edges", "4 + 4 = 8 vertices"], cuboid(4, 4, 4, labs=False)),
        TRIP),
   item("LO1", "How many edges does a cube have? How many of them can you see in a drawing?", "12; 9 (3 are hidden)",
        ["4 on top, 4 on the bottom, 4 up the sides", "12 edges", "3 are at the back, so 9 can be seen"],
        tw("How many vertices does a cube have? How many of them can you see in a drawing?", "8; 7 (1 is hidden)", ["4 on top, 4 on the bottom", "8 vertices", "1 is at the back, so 7 can be seen"])),
   item("LO2", "Describe the faces of a square-based pyramid.", "1 square and 4 triangles",
        ["The base is a square", "The sloping faces are triangles", "1 + 4 = 5 faces"],
        tw("Describe the faces of a cuboid.", "6 rectangles (in 3 pairs of opposite, identical faces)", ["All the faces are rectangles", "Opposite faces match", "6 faces"])),
   item("LO1", "How many faces, edges and vertices does a triangular-based pyramid have?", "4 faces, 6 edges, 4 vertices",
        ["1 + 3 = 4 faces", "3 + 3 = 6 edges", "3 + 1 = 4 vertices"],
        tw("How many faces, edges and vertices does a pentagonal-based pyramid have?", "6 faces, 10 edges, 6 vertices", ["1 + 5 = 6 faces", "5 + 5 = 10 edges", "5 + 1 = 6 vertices"])),
   item("LO1", "Explain the difference between an edge and a vertex.", "An edge is a line where two faces meet; a vertex is a point (corner) where edges meet.",
        ["Edge: a line", "where two faces meet", "Vertex: a corner where edges meet"],
        tw("Explain why some edges in a drawing of a cuboid are dashed.", "They are at the back of the shape, hidden behind the faces at the front.", ["Dashed = hidden", "They're behind the front faces", "They are still edges"]))],
  "silver": [
   item("LO2", "A prism has ends with 9 sides. How many faces, edges and vertices does it have?", "11 faces, 27 edges, 18 vertices",
        ["9 + 2 = 11 faces", "3 × 9 = 27 edges", "2 × 9 = 18 vertices"],
        tw("A prism has ends with 12 sides. How many faces, edges and vertices does it have?", "14 faces, 36 edges, 24 vertices", ["12 + 2 = 14", "3 × 12 = 36", "2 × 12 = 24"])),
   item("LO2", "A pyramid has a base with 8 sides. How many faces, edges and vertices does it have?", "9 faces, 16 edges, 9 vertices",
        ["8 + 1 = 9 faces", "2 × 8 = 16 edges", "8 + 1 = 9 vertices"],
        tw("A pyramid has a base with 10 sides. How many faces, edges and vertices does it have?", "11 faces, 20 edges, 11 vertices", ["10 + 1 = 11", "2 × 10 = 20", "10 + 1 = 11"])),
   item("LO1", "Use the diagram. How many faces, edges and vertices does the L-shaped prism have?", "8 faces, 18 edges, 12 vertices",
        ["2 L-shaped ends + 6 rectangles = 8 faces", "6 + 6 + 6 = 18 edges", "6 + 6 = 12 vertices"],
        tw("Use the diagram. How many faces, edges and vertices does the T-shaped prism have?", "10 faces, 24 edges, 16 vertices", ["2 T-shaped ends + 8 rectangles = 10 faces", "8 + 8 + 8 = 24 edges", "8 + 8 = 16 vertices"],
           prism([[0, 0], [6, 0], [6, 1.6], [4, 1.6], [4, 4], [2, 4], [2, 1.6], [0, 1.6]], 3)),
        prism([[0, 0], [5, 0], [5, 1.8], [1.8, 1.8], [1.8, 4], [0, 4]], 3)),
   item("LO2", "A solid has 10 faces and 16 vertices. How many edges does it have?", "24",
        ["F + V − E = 2", "10 + 16 − E = 2", "E = 24"],
        tw("A solid has 9 faces and 9 vertices. How many edges does it have?", "16", ["F + V − E = 2", "9 + 9 − E = 2", "E = 16"])),
   item("LO2", "A prism has 21 edges. What shape are its ends? How many faces does it have?", "Heptagons (7 sides); 9 faces",
        ["3n = 21, so n = 7", "The ends have 7 sides", "7 + 2 = 9 faces"],
        tw("A prism has 18 vertices. What shape are its ends? How many edges does it have?", "Nonagons (9 sides); 27 edges", ["2n = 18, so n = 9", "The ends have 9 sides", "3 × 9 = 27 edges"]))],
  "gold": [
   item("LO2", "Explain why a prism always has an even number of vertices.", "Its vertices are the corners of its two identical ends: n + n = 2n, which is even.",
        ["The vertices are all on the two ends", "Each end has n corners", "2n is always even"],
        tw("Explain why a prism's number of edges is always a multiple of 3.", "n edges round each end and n joining them: 3n.", ["n round one end", "n round the other", "n joining them: 3n"])),
   item("LO2", "Can a pyramid have 15 edges? Explain.", "No: a pyramid has 2n edges, which is always even.",
        ["A pyramid with an n-sided base has 2n edges", "2n is even", "15 is odd, so no"],
        tw("Can a prism have 20 edges? Explain.", "No: a prism has 3n edges, and 20 isn't a multiple of 3.", ["3n edges", "20 ÷ 3 isn't whole", "So no"])),
   item("LO1", "A cube has one corner sliced off, leaving a new triangular face. How many faces, edges and vertices does the new shape have?", "7 faces, 15 edges, 10 vertices",
        ["One new face: 6 + 1 = 7", "3 new edges round the triangle: 12 + 3 = 15", "1 vertex replaced by 3: 8 − 1 + 3 = 10 (check: 7 + 10 − 15 = 2)"],
        tw("A square-based pyramid has its apex sliced off, leaving a new square face on top. How many faces, edges and vertices does the new shape have?", "6 faces, 12 edges, 8 vertices",
           ["One new face: 5 + 1 = 6", "4 new edges: 8 + 4 = 12", "The apex is replaced by 4: 5 − 1 + 4 = 8 (check: 6 + 8 − 12 = 2)"])),
   item("LO2", "A solid has F faces, E edges and V vertices. It is a prism with n-sided ends. Show that F + V − E = 2.", "(n + 2) + 2n − 3n = 2.",
        ["F = n + 2, V = 2n, E = 3n", "F + V − E = n + 2 + 2n − 3n", "= 2"],
        tw("Show that F + V − E = 2 for a pyramid on an n-sided base.", "(n + 1) + (n + 1) − 2n = 2.", ["F = n + 1, V = n + 1, E = 2n", "n + 1 + n + 1 − 2n", "= 2"])),
   item("LO2", "Two cubes are glued together face to face to make a cuboid. How many faces, edges and vertices does the cuboid have? Why isn't it 12 faces?", "6 faces, 12 edges, 8 vertices; the glued faces are inside and the sides join into single faces.",
        ["Two glued faces disappear inside", "The side faces join into longer rectangles", "So still 6, 12, 8"],
        tw("A cube is glued on top of a square-based pyramid with the same base. How many faces, edges and vertices does the new shape have?", "9 faces, 16 edges, 9 vertices",
           ["The glued squares disappear: 6 + 5 − 2 = 9 faces", "Edges: 12 + 8 − 4 = 16", "Vertices: 8 + 5 − 4 = 9 (check: 9 + 9 − 16 = 2)"]))]},
 "exitWritten": True,
 "exitA": [{"q": "How many faces, edges and vertices does a triangular prism have?", "a": "5, 9 and 6"},
           {"q": "A pyramid has a base with 5 sides. How many edges does it have?", "a": "10"}],
 "exitB": [{"q": "How many edges does a cuboid have?", "a": "12"},
           {"q": "A solid has 5 faces and 5 vertices. How many edges does it have?", "a": "8"}],
 "plenary": {"q": "How can you count the edges of a shape without missing any or counting any twice?",
   "follow": "Next lesson: nets of cubes.",
   "graph": CUB,
   "notes": "Systematically: the top, then the bottom, then the ones joining them. Check with F + V − E = 2."},
}
save(Ld, "u14-l1")
