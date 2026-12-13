# Builds u14-l5.json: Year 8 Unit 14 Lesson 5, Prisms
# L.O.1 prism, cross-section, congruent: a prism has congruent cross-sections when sliced parallel to its ends
# L.O.2 decide whether a 3-D shape is a prism; cubes and cuboids are prisms
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cuboid, prism, nprism, npyramid, frustum, prism_slice, regpoly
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
LSH = [[0, 0], [5, 0], [5, 1.8], [1.8, 1.8], [1.8, 4], [0, 4]]
TSH = [[0, 0], [6, 0], [6, 1.6], [4, 1.6], [4, 4], [2, 4], [2, 1.6], [0, 1.6]]
HEX = regpoly(6, 2, -math.pi / 2 - math.pi / 6)
TRIP = prism(TRI, 6, hf=[0]); TRIP_S = prism(TRI, 6, hf=[0], extra=[prism_slice(TRI, 3)])
LP = prism(LSH, 4, hf=[0]); LP_S = prism(LSH, 4, hf=[0], extra=[prism_slice(LSH, 2)])
TP = prism(TSH, 3, hf=[0])
HEXP = nprism(6, 2, 5, hf=[0])
SQPY = npyramid(4, 2.4, 3.2); PENTPY = npyramid(5, 2.4, 3.2)
FRU = frustum(4, 2, 3)
CUB = cuboid(5, 3, 2, labs=False)
CUB_S = cuboid(5, 3, 2, labs=False, extra=[{"p": [[2.5, 0, 0], [2.5, 3, 0], [2.5, 3, 2], [2.5, 0, 2]], "fill": "#E5484D", "op": 0.6}])

Ld = {
 "id": "U14-L5", "unit": "Year 8 · Volume and surface area of prisms", "title": "Prisms",
 "objectives": [
  {"n": "1", "short": "Cross-sections", "head": "Prisms and cross-sections",
   "text": "I can explain what a prism is, and identify its cross-section: every slice parallel to its ends is congruent.",
   "pos": "Understand and use the terms cross-section, congruent and prism; understand a prism has congruent cross-sections when sliced parallel to its cross-section; be able to identify a cross section of a prism from a manipulative or 2-D representation", "cycle": "Part 1"},
  {"n": "2", "short": "Prism or not?", "head": "Prism or not?",
   "text": "I can decide whether a 3-D shape is a prism, and explain why cubes and cuboids are prisms.",
   "pos": "Be able to identify whether a 3-D shape is a prism or not; understand cubes and cuboids are prisms", "cycle": "Part 2"}],
 "timing": TIMING("prisms and cross-sections", "prism or not?"), "pace": PACE,
 "resources": "Some solids, or a Toblerone box, a pencil, a cereal box and a pyramid. Play-dough and a plastic knife to slice. Exit ticket B slips.",
 "prereq": [
  {"title": "Faces, edges and vertices", "remind": "A prism with n-sided ends has n + 2 faces.", "eg": "a triangular prism has 5 faces"},
  {"title": "Congruent", "remind": "Congruent shapes are exactly the same shape and size.", "eg": "two copies of the same triangle"},
  {"title": "Polygons", "remind": "Pentagon 5 sides, hexagon 6, heptagon 7, octagon 8.", "eg": "a hexagon has 6 sides"}],
 "explore": {"title": "slice it",
  "intro": "A guided investigation, then free play. Drag the slider to slice through a solid. Watch the shape of the slice: does it stay the same?",
  "prompts": ["What happens to the slice as you move through a prism? Through a pyramid?", "What does congruent mean?", "Which ways can you slice a cuboid and always get the same shape?", "How can you tell whether a shape is a prism?"]},
 "keywords": [KW["prism"], KW["cross-section"], KW["congruent"], KW["pyramid"], KW["cuboid"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L4 Surface area of cuboids", "q": "Find the surface area of a cuboid 5 cm by 4 cm by 2 cm.", "a": "76 cm²"},
  {"tag": "LAST WEEK · U14 L1 Faces, edges and vertices", "q": "How many vertices does a pentagonal prism have?", "a": "10"},
  {"tag": "LAST MONTH · U12 L5 Bearings: finding missing angles", "q": "The bearing of B from A is 040°. The bearing of C from A is 110°. Find angle BAC.", "a": "70°"},
  {"tag": "LAST YEAR · Y7 U15 L9 Adding and subtracting fractions", "q": "Work out 1/3 + 1/4.", "a": "7/12"}],
 "cycles": [
  {"short": "Cross-sections", "title": "Prisms and cross-sections", "los": "Objective 1", "sectionAnim": "slice",
   "concept": {"title": "The same shape all the way through",
    "points": ["A prism is a 3-D shape with the same cross-section all the way through its length.",
               "Slice it parallel to its ends and every slice is congruent: exactly the same shape and size. The cross-section is the shape of the ends.",
               "A prism is named after its cross-section: triangular prism, hexagonal prism, L-shaped prism."],
    "key": "Every slice is congruent.",
    "graph": TRIP_S,
    "notes": "The red slice is the same triangle as the blue end, wherever you cut."},
   "pairs": [
    {"change": "naming the cross-section.",
     "method": {"title": "Naming the cross-section", "steps": [["Find the two identical ends.", "the blue faces"], ["Name the shape of the end: that's the cross-section.", "a triangle"], ["Name the prism after it.", "a triangular prism"]]},
     "ido": {"q": "What is the cross-section of this prism? Name the prism.", "steps": ["The blue end", "A triangle", "A triangular prism"], "graph": TRIP},
     "wedo": {"q": "What is the cross-section of this prism? Name the prism.", "steps": ["The blue end", "A hexagon", "A hexagonal prism"], "graph": HEXP}},
    {"change": "congruent slices.",
     "method": {"title": "Congruent slices", "steps": [["A slice parallel to the end is congruent to the end.", "the same shape"], ["So it has the same side lengths and angles.", "the same size"], ["And the same area.", "the same area"]]},
     "ido": {"q": "A prism's cross-section is a triangle with sides 3 cm, 4 cm and 5 cm. A slice is cut parallel to the end. What are the side lengths of the slice?", "steps": ["Parallel to the end", "Congruent", "3 cm, 4 cm and 5 cm"]},
     "wedo": {"q": "An L-shaped prism has a cross-section of area 14 cm². A slice is cut parallel to the end. What is the area of the slice?", "steps": ["Parallel to the end", "Congruent", "14 cm²"], "graph": LP_S}},
    {"change": "the faces.",
     "method": {"title": "The faces of a prism", "steps": [["2 congruent ends (the cross-section).", "2 pentagons"], ["One rectangle for each side of the cross-section.", "5 rectangles"], ["Total.", "2 + 5 = 7 faces"]]},
     "ido": {"q": "A prism's cross-section has 5 sides. Describe its faces.", "steps": ["2 pentagons", "5 rectangles", "7 faces"]},
     "wedo": {"q": "A prism's cross-section is an L shape with 6 sides. Describe its faces.", "steps": ["2 L shapes", "6 rectangles", "8 faces"], "graph": LP}}],
   "cloze": {"text": "A {prism} has the same {cross-section} all the way through. Slices parallel to its ends are {congruent}: the same shape and size. The other faces are {rectangles}.",
             "extra": ["pyramid", "triangles", "similar"]},
   "mcqs": [
    {"q": "A prism's cross-section is a hexagon. What shape is a slice parallel to its ends?", "opts": ["The same hexagon", "A smaller hexagon", "A rectangle", "A triangle"], "ans": "A",
     "why": ["✓ Slices parallel to the ends are congruent", "It doesn't shrink: that's a pyramid", "That's a slice along the length", "No"], "notes": ""},
    {"q": "What does congruent mean?", "opts": ["Exactly the same shape and size", "The same shape, different size", "The same area only", "Parallel"], "ans": "A",
     "why": ["✓", "That's similar", "Different shapes can have the same area", "Parallel is about lines"], "notes": ""}],
   "miscons": [
    {"who": "Zara", "task": "What is the cross-section of this prism?",
     "lines": ["The face at the front is a triangle and the long faces are rectangles", "The cross-section is a rectangle"], "wrong": 1,
     "why": "The cross-section is the shape you see when you slice parallel to the ends: the triangle. The rectangles run along the length.",
     "fix": ["The face at the front is a triangle and the long faces are rectangles", "The cross-section is the triangle (the ends)"],
     "graph": TRIP, "notes": "Slice a Toblerone: every slice is a triangle."}],
   "activity": {"title": "Prisms and cross-sections", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many sides does the cross-section (the blue face) have?", "a": "6"},
       {"q": "Use the diagram. How many faces does the prism have?", "a": "8"},
       {"q": "Use the diagram. A slice is cut parallel to the blue face. How many sides does the slice have?", "a": "6"}],
     "yellow": [
       {"q": "A prism's cross-section is a pentagon. How many rectangular faces does it have?", "a": "5"},
       {"q": "A prism's cross-section has an area of 12 cm². A slice is cut parallel to the end. What is the area of the slice?", "a": "12 cm²"},
       {"q": "A prism has 9 faces. What shape is its cross-section?", "a": "Heptagon"}],
     "red": [
       {"q": "A triangular prism's cross-section has sides 5 cm, 5 cm and 6 cm. A slice is cut parallel to the end. What is the perimeter of the slice?", "a": "16 cm"},
       {"q": "A prism has 10 faces. How many edges does it have?", "a": "24"},
       {"q": "A cuboid 6 cm by 4 cm by 3 cm is sliced parallel to its 4 cm by 3 cm faces. What is the area of the slice?", "a": "12 cm²"}]},
    "graph": {"tier": "green", **LP}},
   "hinge": {"q": "Which of these is the cross-section of a cylinder-free 'Toblerone' box?", "opts": ["A triangle", "A rectangle", "A square", "A pentagon"], "ans": "A", "fs": "26",
    "why": ["✓ The ends are triangles", "The long faces are rectangles", "No", "No"], "notes": ""}},
  {"short": "Prism or not?", "title": "Prism or not?", "los": "Objective 2", "sectionAnim": "notprism",
   "concept": {"title": "Is there a direction where every slice is the same?",
    "points": ["If you can slice a shape one way and get congruent slices all the way through, it's a prism.",
               "A pyramid narrows to a point, so its slices shrink: it's not a prism. Nor is a shape that tapers, like a lampshade.",
               "Cubes and cuboids are prisms: you can slice them three ways and get congruent rectangles every time."],
    "key": "Same slice all the way through: prism.",
    "graph": CUB_S,
    "notes": "Every slice of a cuboid parallel to an end is the same rectangle."},
   "pairs": [
    {"change": "a pyramid.",
     "method": {"title": "Prism or not?", "steps": [["Imagine slicing it parallel to one face.", "slice from the base up"], ["Do the slices stay the same shape and size?", "they get smaller"], ["Same all the way: prism. Changing: not a prism.", "not a prism"]]},
     "ido": {"q": "Is this shape a prism? Explain.", "steps": ["Slice from the base up", "The squares get smaller", "Not a prism"], "graph": SQPY},
     "wedo": {"q": "Is this shape a prism? Explain.", "steps": ["Slice parallel to the ends", "Every slice is the same L shape", "A prism"], "graph": LP}},
    {"change": "cuboids.",
     "method": {"title": "Cubes and cuboids are prisms", "steps": [["Slice parallel to any face.", "the slices are rectangles"], ["They're all congruent.", "the same size every time"], ["So it's a prism: the cross-section is a rectangle.", "a rectangle-based prism"]]},
     "ido": {"q": "Is a cuboid a prism? What is its cross-section?", "steps": ["Slice parallel to an end", "Congruent rectangles", "Yes: a rectangle"], "graph": CUB_S},
     "wedo": {"q": "Is a cube a prism? What is its cross-section?", "steps": ["Slice parallel to a face", "Congruent squares", "Yes: a square"]}},
    {"change": "tapering shapes.",
     "method": {"title": "Shapes that taper", "steps": [["Compare the two ends.", "a big square and a small square"], ["They are not congruent.", "different sizes"], ["So the slices change: not a prism.", "not a prism"]]},
     "ido": {"q": "Is this shape a prism? Explain.", "steps": ["Bottom 4 cm square, top 2 cm square", "Not congruent", "Not a prism"], "graph": FRU},
     "wedo": {"q": "Is a pentagonal-based pyramid a prism? Explain.", "steps": ["It narrows to a point", "Slices shrink", "Not a prism"], "graph": PENTPY}}],
   "cloze": {"text": "A {pyramid} narrows to a point, so its slices get smaller: it is not a prism. A {cuboid} is a prism, because every slice parallel to a face is a congruent {rectangle}.",
             "extra": ["cylinder", "triangle", "point"]},
   "mcqs": [
    {"q": "Which of these is a prism?", "opts": ["A cube", "A square-based pyramid", "A cone", "A sphere"], "ans": "A",
     "why": ["✓ Every slice is the same square", "It narrows to a point", "It narrows to a point", "Its slices are circles of different sizes"], "notes": ""},
    {"q": "How many directions can you slice a cuboid and get congruent slices?", "opts": ["3", "1", "2", "6"], "ans": "A",
     "why": ["✓ Parallel to each pair of faces", "There's more than one", "There are three pairs of faces", "Opposite faces give the same direction"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Is a cuboid a prism?",
     "lines": ["A prism has triangles or other polygons at the ends", "A cuboid has rectangles, so it isn't a prism"], "wrong": 1,
     "why": "A rectangle is a polygon too. Every slice parallel to an end of a cuboid is the same rectangle, so a cuboid is a prism (and so is a cube).",
     "fix": ["A prism has the same cross-section all the way through", "A cuboid's slices are all the same rectangle, so it is a prism"],
     "graph": CUB_S, "notes": ""}],
   "activity": {"title": "Prism or not?", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Is this shape a prism?", "a": "No"},
       {"q": "Use the diagram. How many faces does it have?", "a": "6"},
       {"q": "Use the diagram. Are the top and bottom faces congruent?", "a": "No"}],
     "yellow": [
       {"q": "Is a cube a prism?", "a": "Yes"},
       {"q": "How many different directions can you slice a cuboid so that all the slices are congruent?", "a": "3"},
       {"q": "Is a square-based pyramid a prism?", "a": "No"}],
     "red": [
       {"q": "A cuboid is 5 cm by 3 cm by 2 cm. It is sliced parallel to one of its faces. What is the largest possible area of the slice?", "a": "15 cm²"},
       {"q": "A shape has two congruent hexagonal faces joined by 6 rectangles. Is it a prism?", "a": "Yes"},
       {"q": "A prism has a cross-section of area 15 cm² and is 8 cm long. A 1 cm slice is cut off one end. What is the area of the new cut face?", "a": "15 cm²"}]},
    "graph": {"tier": "green", **FRU}},
   "problem": {"title": "Cutting cheese",
    "context": "A block of cheese is a triangular prism, 10 cm long. Its cross-section is a triangle with a base of 6 cm and a height of 4 cm.",
    "question": "(a) What is the area of the cross-section? (b) The cheese is cut into 5 equal slices parallel to its ends. What is the area of one of the cut faces? (c) How many faces does each slice have?",
    "think": ["Area of a triangle = ½ × base × height.", "Slices parallel to the ends are congruent to the ends.", "Each slice is itself a small triangular prism."],
    "graph": prism([[0, 0], [6, 0], [3, 4]], 10, hf=[0], extra=[prism_slice([[0, 0], [6, 0], [3, 4]], 4)]),
    "answer": ["(a) ½ × 6 × 4 = 12 cm².", "(b) 12 cm²: the slice is congruent to the end.", "(c) 5 faces: 2 triangles and 3 rectangles."],
    "notes": "Each slice is a triangular prism 2 cm long."},
   "hinge": {"q": "Which shape is NOT a prism?", "opts": ["A pyramid", "A cube", "A hexagonal prism", "A Toblerone box"], "ans": "A", "fs": "26",
    "why": ["✓ Its slices shrink", "Congruent square slices", "Congruent hexagon slices", "Congruent triangle slices"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. What is the cross-section of this prism? Name the prism.", "A triangle; a triangular prism",
        ["The blue end", "A triangle", "A triangular prism"],
        tw("Use the diagram. What is the cross-section of this prism? Name the prism.", "A hexagon; a hexagonal prism", ["The blue end", "A hexagon", "A hexagonal prism"], HEXP), TRIP),
   item("LO1", "Explain what congruent means.", "Exactly the same shape and size.",
        ["Same shape", "Same size", "Congruent"],
        tw("Explain what a cross-section of a prism is.", "The shape of a slice parallel to its ends: the shape of the ends.", ["Slice parallel to the ends", "The shape of the slice", "It's the same all the way"])),
   item("LO2", "Is a cuboid a prism? Explain.", "Yes: every slice parallel to an end is the same rectangle.",
        ["Slice parallel to an end", "Congruent rectangles", "Yes"],
        tw("Is a square-based pyramid a prism? Explain.", "No: its slices get smaller towards the apex.", ["Slice from the base up", "They shrink", "No"])),
   item("LO1", "A prism's cross-section is an octagon. How many faces does it have?", "10",
        ["2 octagons", "8 rectangles", "10 faces"],
        tw("A prism's cross-section is a heptagon. How many faces does it have?", "9", ["2 heptagons", "7 rectangles", "9 faces"])),
   item("LO1", "A prism's cross-section has an area of 20 cm². A slice is cut parallel to the end. What is its area?", "20 cm²",
        ["Parallel to the end", "Congruent", "20 cm²"],
        tw("A prism's cross-section has a perimeter of 18 cm. A slice is cut parallel to the end. What is its perimeter?", "18 cm", ["Parallel to the end", "Congruent", "18 cm"]))],
  "silver": [
   item("LO1", "Use the diagram. Describe the cross-section of this prism and its faces.", "A T shape with 8 sides; 2 T-shaped ends and 8 rectangles: 10 faces",
        ["The ends are T shapes", "8 sides, so 8 rectangles", "10 faces"],
        tw("Use the diagram. Describe the cross-section of this prism and its faces.", "An L shape with 6 sides; 2 L-shaped ends and 6 rectangles: 8 faces", ["L-shaped ends", "6 rectangles", "8 faces"], LP), TP),
   item("LO2", "A cuboid is 8 cm by 5 cm by 2 cm. It can be sliced three ways to give congruent slices. Find the area of each kind of slice.", "40 cm², 16 cm² and 10 cm²",
        ["Parallel to the 8 by 5 faces: 40 cm²", "Parallel to the 8 by 2 faces: 16 cm²", "Parallel to the 5 by 2 faces: 10 cm²"],
        tw("A cube has edges of 6 cm. Find the area of a slice parallel to a face.", "36 cm²", ["Every slice is a square", "6 × 6", "36 cm²"])),
   item("LO2", "Use the diagram. Is this shape a prism? Explain.", "No: the top square is smaller than the bottom square, so the slices change size.",
        ["Bottom 4 cm, top 2 cm", "Not congruent", "Not a prism"],
        tw("Is a cone a prism? Explain.", "No: it narrows to a point, so the slices shrink (and it has a curved face).", ["Slices shrink", "It narrows to a point", "Not a prism"]), FRU),
   item("LO1", "A prism has 21 edges. What shape is its cross-section?", "A heptagon",
        ["A prism with n-sided ends has 3n edges", "3n = 21, n = 7", "A heptagon"],
        tw("A prism has 18 vertices. What shape is its cross-section?", "A nonagon", ["2n vertices", "2n = 18, n = 9", "A nonagon"])),
   item("LO1", "The cross-section of a prism is a right-angled triangle with shorter sides 6 cm and 8 cm. Find the area of a slice parallel to the end.", "24 cm²",
        ["The slice is congruent to the end", "½ × 6 × 8", "24 cm²"],
        tw("The cross-section of a prism is a square of side 7 cm. Find the area of a slice parallel to the end.", "49 cm²", ["Congruent to the end", "7 × 7", "49 cm²"]))],
  "gold": [
   item("LO2", "A cuboid is sliced parallel to its faces in three directions. The slices have areas 24 cm², 12 cm² and 8 cm². Find the dimensions of the cuboid.", "6 cm by 4 cm by 2 cm",
        ["The slices are the three different faces", "Find three numbers that multiply in pairs to 24, 12 and 8", "6, 4 and 2"],
        tw("The three kinds of slice of a cuboid have areas 35 cm², 21 cm² and 15 cm². Find its dimensions.", "7 cm by 5 cm by 3 cm", ["Pairs multiply to 35, 21, 15", "7 × 5, 7 × 3, 5 × 3", "7 by 5 by 3"])),
   item("LO2", "A triangular prism is sliced parallel to one of its rectangular faces. Are the slices congruent? Explain.", "No: the slices are rectangles that get narrower towards the opposite edge (same length, different widths).",
        ["The slices are rectangles", "Their length stays the same", "Their width shrinks: not congruent"],
        tw("A cuboid is cut in half diagonally from one top edge to the opposite bottom edge. Is each half a prism?", "Yes: each half is a triangular prism", ["The cut face is a rectangle", "Each end becomes a right-angled triangle", "Same triangle all the way: a prism"])),
   item("LO1", "A prism's cross-section is a regular hexagon with sides 3 cm. The prism is cut into 4 slices parallel to the ends. What is the total perimeter of all the cut faces (both sides of each cut)?", "108 cm",
        ["3 cuts make 4 slices", "Each cut makes 2 hexagon faces: 6 faces", "6 × 18 = 108 cm"],
        tw("A prism's cross-section is a square of side 5 cm. It is cut into 3 slices parallel to the ends. What is the total area of the new cut faces?", "100 cm²", ["2 cuts", "4 new faces", "4 × 25 = 100 cm²"])),
   item("LO2", "Can a prism have an odd number of vertices? Explain.", "No: its vertices are the corners of its two congruent ends, n + n = 2n, which is even.",
        ["Vertices are on the two ends", "Each end has n corners", "2n is even: no"],
        tw("Can a prism have 20 faces? If so, what is its cross-section?", "Yes: an 18-sided polygon", ["n + 2 faces", "n = 18", "Yes"])),
   item("LO1", "Two congruent triangular prisms are joined along a rectangular face to make a cuboid 6 cm by 4 cm by 10 cm. Describe the cross-section of each triangular prism.", "A right-angled triangle with shorter sides 6 cm and 4 cm",
        ["The cuboid's end (6 by 4) is cut along a diagonal", "Each half of the end is a right-angled triangle", "Shorter sides 6 cm and 4 cm"],
        tw("For the same prisms, find the area of each cross-section.", "12 cm²", ["½ × 6 × 4", "= 12", "12 cm²"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Explain what a prism is.", "a": "A 3-D shape with the same cross-section all the way through"},
           {"q": "Is a square-based pyramid a prism? Why?", "a": "No: its slices get smaller"}],
 "exitB": [{"q": "What is the cross-section of a hexagonal prism?", "a": "A hexagon"},
           {"q": "A prism's cross-section has 7 sides. How many faces does it have?", "a": "9"}],
 "plenary": {"q": "How can you tell whether a 3-D shape is a prism?",
   "follow": "Next lesson: nets of prisms.",
   "graph": TRIP_S,
   "notes": "Find a direction where every slice is congruent (two congruent ends joined by rectangles). Pyramids and tapering shapes aren't prisms; cubes and cuboids are."},
}
Ld["cycles"][0]["hinge"]["q"] = "What is the cross-section of a Toblerone box?"
save(Ld, "u14-l5")
