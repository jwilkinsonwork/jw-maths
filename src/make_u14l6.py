# Builds u14-l6.json: Year 8 Unit 14 Lesson 6, Nets of prisms
# L.O.1 visualise nets folding into prisms and pyramids: a prism's net is 2 cross-sections and rectangles
# L.O.2 decide from a net whether a shape is a prism (or a pyramid), and whether the net folds up
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import prism, nprism, npyramid, regpoly, prismnet, prismnet_faces, pyrnet
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
CS = "#9DBDFC"  # cross-sections blue in nets
def ends_blue(n): return {n: CS, n + 1: CS}

TRI = [[0, 0], [4, 0], [2, 3]]
RT = [[0, 0], [4, 0], [0, 3]]                      # 3-4-5 triangle: sides 4, 5, 3
PENT = regpoly(5, 2, -math.pi / 2 - math.pi / 5); HEX = regpoly(6, 2, -math.pi / 2 - math.pi / 6)
LSH = [[0, 0], [5, 0], [5, 1.8], [1.8, 1.8], [1.8, 4], [0, 4]]
TRIN = prismnet(TRI, 6, 1, fc=ends_blue(3))
PENTN = prismnet(PENT, 4, 2, fc=ends_blue(5))
HEXN = prismnet(HEX, 3, 2, fc=ends_blue(6))
LN = prismnet(LSH, 3, 0, fc=ends_blue(6))
SQPYN = pyrnet([[-2, -2], [2, -2], [2, 2], [-2, 2]], 3, fc={0: CS})
PENTPYN = pyrnet(regpoly(5, 2.2, math.pi / 2), 3, fc={0: CS})
TETN = pyrnet(regpoly(3, 2.3, math.pi / 2), 2.5)
BADTRI = prismnet(TRI, 6, 0, ends=[[0, "top"], [2, "top"]], fc=ends_blue(3))
OKTRI2 = prismnet(TRI, 6, 0, ends=[[0, "top"], [2, "bottom"]], fc=ends_blue(3))
RTN = prismnet(RT, 10, 0, labs=["4 cm", "5 cm", "3 cm", "", ""], fc=ends_blue(3), dims=[{"a": [0, -10], "b": [0, 0], "t": "10 cm"}])
TENT = prismnet([[0, 0], [3, 0], [1.5, 2]], 4, 0, labs=["floor", "side", "side", "end", "end"], fc=ends_blue(3))

Ld = {
 "id": "U14-L6", "unit": "Year 8 · Volume and surface area of prisms", "title": "Nets of prisms",
 "objectives": [
  {"n": "1", "short": "Nets", "head": "Nets of prisms and pyramids",
   "text": "I can picture nets folding into prisms and pyramids, and explain why a prism's net has two cross-sections and the rest rectangles.",
   "pos": "Experience visualising folding nets into pyramids and prisms; understand a prism has two cross-sectional faces and the others are rectangles", "cycle": "Part 1"},
  {"n": "2", "short": "From the net", "head": "Reading a net",
   "text": "I can decide from its net whether a shape is a prism, and whether the net will fold up.",
   "pos": "Be able to identify whether a shape is a prism or not from its net", "cycle": "Part 2"}],
 "timing": TIMING("nets of prisms and pyramids", "reading a net"), "pace": PACE,
 "resources": "Printed nets of a triangular prism and a square-based pyramid to cut and fold (or a Toblerone box to open out). Scissors, tape. Exit ticket B slips.",
 "prereq": [
  {"title": "Prisms", "remind": "A prism has the same cross-section all the way through.", "eg": "a triangular prism"},
  {"title": "Nets", "remind": "A net is a 3-D shape opened out flat.", "eg": "a cube's net has 6 squares"},
  {"title": "Pyramids", "remind": "A pyramid has a base, and triangles meeting at the apex.", "eg": "a square-based pyramid"}],
 "explore": {"title": "fold the net",
  "intro": "A guided investigation, then free play. Drag the slider to fold each net up. It's see-through, so watch the faces meet.",
  "prompts": ["What do all the prism nets have in common?", "How is a pyramid's net different?", "Can you tell from a net what shape it makes, before you fold it?", "Where can the ends of a prism's net go?"]},
 "keywords": [KW["net"], KW["prism"], KW["cross-section"], KW["pyramid"], KW["apex"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L5 Prisms", "q": "A prism's cross-section has 7 sides. How many faces does it have?", "a": "9"},
  {"tag": "LAST WEEK · U14 L2 Nets of cubes", "q": "A cube has edges 4 cm long. Find the area of its net.", "a": "96 cm²"},
  {"tag": "LAST MONTH · U12 L6 Generalising A from B and B from A", "q": "The bearing of B from A is 300°. Find the bearing of A from B.", "a": "120°"},
  {"tag": "LAST YEAR · Y7 U15 L10 Adding and subtracting fractions II", "q": "Work out 2/3 − 1/4.", "a": "5/12"}],
 "cycles": [
  {"short": "Nets", "title": "Nets of prisms and pyramids", "los": "Objective 1", "sectionAnim": "pfold",
   "concept": {"title": "Two ends and a strip of rectangles",
    "points": ["A prism's net has two congruent cross-sections (the ends) and a rectangle for each side of the cross-section.",
               "The rectangles are all as long as the prism. Their widths are the side lengths of the cross-section.",
               "A pyramid's net has its base and a triangle on each side of the base: the triangles fold up to meet at the apex."],
    "key": "Prism: 2 ends + rectangles. Pyramid: base + triangles.",
    "graph": TRIN,
    "notes": "Blue: the two triangular ends. The three rectangles wrap round to join them."},
   "pairs": [
    {"change": "a prism's net.",
     "method": {"title": "The faces in a prism's net", "steps": [["Find the two congruent ends: the cross-sections.", "2 triangles"], ["Count the rectangles: one for each side of the cross-section.", "3 rectangles"], ["Total.", "5 faces"]]},
     "ido": {"q": "Describe the faces in this net. What does it make?", "steps": ["2 triangles", "3 rectangles", "5 faces: a triangular prism"], "graph": TRIN},
     "wedo": {"q": "Describe the faces in this net. What does it make?", "steps": ["2 pentagons", "5 rectangles", "7 faces: a pentagonal prism"], "graph": PENTN}},
    {"change": "the sizes of the rectangles.",
     "method": {"title": "The sizes of the rectangles", "steps": [["Every rectangle is as long as the prism.", "10 cm"], ["Each width is one side of the cross-section.", "4 cm, 5 cm, 3 cm"], ["Write the rectangles.", "4 by 10, 5 by 10, 3 by 10"]]},
     "ido": {"q": "A prism is 10 cm long. Its cross-section is a triangle with sides 3 cm, 4 cm and 5 cm. What size are the rectangles in its net?", "steps": ["10 cm long", "3, 4 and 5 cm wide", "3 by 10, 4 by 10, 5 by 10"], "graph": RTN},
     "wedo": {"q": "A prism is 6 cm long. Its cross-section is a regular hexagon with sides 2 cm. What size are the rectangles in its net?", "steps": ["6 cm long", "All 2 cm wide", "Six rectangles 2 cm by 6 cm"]}},
    {"change": "a pyramid's net.",
     "method": {"title": "The faces in a pyramid's net", "steps": [["Find the base.", "a square"], ["Count the triangles: one for each side of the base.", "4 triangles"], ["Total.", "5 faces"]]},
     "ido": {"q": "Describe the faces in this net. What does it make?", "steps": ["A square base", "4 triangles", "5 faces: a square-based pyramid"], "graph": SQPYN},
     "wedo": {"q": "Describe the faces in this net. What does it make?", "steps": ["A pentagon base", "5 triangles", "6 faces: a pentagonal-based pyramid"], "graph": PENTPYN}}],
   "cloze": {"text": "A prism's {net} has two congruent {cross-sections} and a {rectangle} for each side. A pyramid's net has a base and a {triangle} on each side.",
             "extra": ["square", "circles", "apex"]},
   "mcqs": [
    {"q": "How many rectangles are there in the net of a hexagonal prism?", "opts": ["6", "8", "2", "12"], "ans": "A",
     "why": ["✓ One for each side of the hexagon", "That's all the faces", "That's the ends", "That's the vertices"], "notes": ""},
    {"q": "A prism is 8 cm long. Its cross-section has a side of 5 cm. What size is the rectangle for that side?", "opts": ["5 cm by 8 cm", "5 cm by 5 cm", "8 cm by 8 cm", "40 cm by 1 cm"], "ans": "A",
     "why": ["✓ Width = the side, length = the prism", "Only if the prism were 5 cm long", "No", "That's the area, not a size"], "notes": ""}],
   "miscons": [
    {"who": "Kai", "task": "How many rectangles are there in the net of a triangular prism?",
     "lines": ["The net has 5 faces", "so there are 5 rectangles"], "wrong": 1,
     "why": "Two of the faces are the triangular ends. Only the faces joining the ends are rectangles: 3 of them.",
     "fix": ["The net has 5 faces", "2 are triangles (the ends), so 3 are rectangles"],
     "graph": TRIN, "notes": ""}],
   "activity": {"title": "Nets of prisms and pyramids", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many rectangles are in the net?", "a": "5"},
       {"q": "Use the diagram. How many pentagons are in the net?", "a": "2"},
       {"q": "Use the diagram. How many faces does the prism have?", "a": "7"}],
     "yellow": [
       {"q": "How many rectangles are in the net of a hexagonal prism?", "a": "6"},
       {"q": "How many triangles are in the net of a square-based pyramid?", "a": "4"},
       {"q": "A prism is 10 cm long. Its cross-section is a triangle with sides 3 cm, 4 cm and 5 cm. Find the area of the largest rectangle in its net.", "a": "50 cm²"}],
     "red": [
       {"q": "A prism's net has 12 faces. How many of them are rectangles?", "a": "10"},
       {"q": "A pyramid's net has 9 faces. How many of them are triangles?", "a": "8"},
       {"q": "A prism is 10 cm long. Its cross-section is a regular hexagon with sides 3 cm. Find the total area of the rectangles in its net.", "a": "180 cm²"}]},
    "graph": {"tier": "green", **PENTN}},
   "hinge": {"q": "Which describes the net of a pentagonal prism?", "opts": ["2 pentagons and 5 rectangles", "1 pentagon and 5 triangles", "5 pentagons and 2 rectangles", "2 pentagons and 7 rectangles"], "ans": "A", "fs": "24",
    "why": ["✓", "That's a pentagonal pyramid", "Swapped", "7 is the total number of faces"], "notes": ""}},
  {"short": "From the net", "title": "Reading a net", "los": "Objective 2", "sectionAnim": "which",
   "concept": {"title": "What will it make? Will it fold?",
    "points": ["Two congruent polygons joined by rectangles: a prism. One polygon with triangles round it: a pyramid.",
               "The two ends must fold to opposite ends of the strip of rectangles: one on each side of the strip.",
               "Edges that meet must match: each rectangle's width equals a side of the cross-section."],
    "key": "Ends on opposite sides of the strip.",
    "graph": OKTRI2,
    "notes": "The ends can go on different rectangles, as long as one is above the strip and one below."},
   "pairs": [
    {"change": "what it makes.",
     "method": {"title": "Prism or pyramid?", "steps": [["Look for two congruent polygons.", "2 hexagons"], ["Are the rest rectangles (prism) or triangles meeting at a point (pyramid)?", "6 rectangles"], ["Name it.", "a hexagonal prism"]]},
     "ido": {"q": "What shape does this net make?", "steps": ["2 hexagons", "6 rectangles", "A hexagonal prism"], "graph": HEXN},
     "wedo": {"q": "What shape does this net make?", "steps": ["4 triangles, no rectangles", "3 fold up round the 4th", "A triangular-based pyramid (tetrahedron)"], "graph": TETN}},
    {"change": "will it fold?",
     "method": {"title": "Will it fold?", "steps": [["Find the two ends.", "the blue triangles"], ["Check they are on opposite sides of the strip.", "both are above it"], ["Same side: they fold onto the same end.", "it won't fold"]]},
     "ido": {"q": "Will this net fold into a triangular prism?", "steps": ["The two blue triangles", "Both above the strip", "No: they land on the same end"], "graph": BADTRI},
     "wedo": {"q": "Will this net fold into a triangular prism?", "steps": ["The two blue triangles", "One above, one below", "Yes"], "graph": OKTRI2}},
    {"change": "matching edges.",
     "method": {"title": "Lengths that match", "steps": [["Each rectangle's width is a side of the cross-section.", "5, 5 and 6 cm"], ["All the rectangles have the same length.", "8 cm"], ["That length is the length of the prism.", "8 cm long"]]},
     "ido": {"q": "A prism's net has rectangles 5 cm by 8 cm, 5 cm by 8 cm and 6 cm by 8 cm. Describe the cross-section, and the length of the prism.", "steps": ["Triangle 5, 5, 6", "All 8 cm long", "Length 8 cm"]},
     "wedo": {"q": "A prism's net has four rectangles, each 3 cm by 7 cm. Describe the cross-section, and the length of the prism.", "steps": ["A shape with four 3 cm sides", "All 7 cm long", "e.g. a 3 cm square; length 7 cm"]}}],
   "cloze": {"text": "Two {congruent} polygons joined by rectangles make a {prism}. The two ends must be on {opposite} sides of the strip of rectangles, or they fold onto the same end.",
             "extra": ["similar", "pyramid", "the same"]},
   "mcqs": [
    {"q": "A net has one hexagon and six triangles. What does it make?", "opts": ["A hexagonal-based pyramid", "A hexagonal prism", "A cube", "It won't fold"], "ans": "A",
     "why": ["✓ The triangles meet at the apex", "A prism needs two hexagons and rectangles", "No", "It will"], "notes": ""},
    {"q": "Both triangles of a triangular prism's net are joined to the top of the strip. Will it fold?", "opts": ["No", "Yes", "Only if they're on the same rectangle", "Only if it's long"], "ans": "A",
     "why": ["✓ They both fold onto the same end", "They overlap", "Still the same end", "Length doesn't matter"], "notes": ""}],
   "miscons": [
    {"who": "Ruby", "task": "Will this net fold into a triangular prism?",
     "lines": ["It has 2 triangles and 3 rectangles", "so it will fold into a triangular prism"], "wrong": 1,
     "why": "The right faces aren't enough: they must be in the right places. Both triangles are on the same side of the strip, so they fold onto the same end and the other end is left open.",
     "fix": ["It has 2 triangles and 3 rectangles", "but both triangles are above the strip, so it won't fold"],
     "graph": BADTRI, "notes": "Move one triangle below the strip and it works."}],
   "activity": {"title": "Reading a net", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Is the shape it makes a prism?", "a": "No"},
       {"q": "Use the diagram. How many faces does the shape have?", "a": "4"},
       {"q": "Use the diagram. How many vertices does the shape have once it's folded?", "a": "4"}],
     "yellow": [
       {"q": "A net has two congruent pentagons and five rectangles. Will it make a prism?", "a": "Yes"},
       {"q": "A net has one hexagon and six triangles. How many vertices does the shape it makes have?", "a": "7"},
       {"q": "A net of a triangular prism has both triangles on the same side of the strip of rectangles. Will it fold into a prism?", "a": "No"}],
     "red": [
       {"q": "A prism's net has rectangles 4 cm by 9 cm, 4 cm by 9 cm and 3 cm by 9 cm. What is the perimeter of the cross-section?", "a": "11 cm"},
       {"q": "For the same net, how long is the prism?", "a": "9 cm"},
       {"q": "The rectangles in a prism's net fit together into one big rectangle 24 cm by 10 cm. What is the perimeter of the cross-section?", "a": "24 cm"}]},
    "graph": {"tier": "green", **TETN}},
   "problem": {"title": "Designing a tent",
    "context": "A tent is a triangular prism 4 m long. Its ends are triangles with a base of 3 m, sloping sides of 2.5 m and a height of 2 m. The net is the floor, two sloping sides and two ends.",
    "question": "(a) Find the area of one sloping side. (b) Find the area of the floor. (c) Find the area of one end.",
    "think": ["Each rectangle is as long as the tent.", "Its width is a side of the triangle.", "Area of a triangle = ½ × base × height."],
    "graph": TENT,
    "answer": ["(a) 2.5 × 4 = 10 m².", "(b) 3 × 4 = 12 m².", "(c) ½ × 3 × 2 = 3 m²."],
    "notes": "Total: 12 + 10 + 10 + 3 + 3 = 38 m² of material: next lesson is surface area of prisms."},
   "hinge": {"q": "A net has two congruent triangles and three rectangles, with one triangle above the strip and one below. What does it make?", "opts": ["A triangular prism", "A triangular-based pyramid", "Nothing: it won't fold", "A square-based pyramid"], "ans": "A", "fs": "24",
    "why": ["✓", "A pyramid net has no rectangles", "Opposite sides is right", "No square"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Describe the faces in this net. What does it make?", "2 hexagons and 6 rectangles: a hexagonal prism",
        ["2 hexagons", "6 rectangles", "A hexagonal prism"],
        tw("Use the diagram. Describe the faces in this net. What does it make?", "2 triangles and 3 rectangles: a triangular prism", ["2 triangles", "3 rectangles", "A triangular prism"], TRIN), HEXN),
   item("LO1", "How many rectangles are in the net of an octagonal prism?", "8",
        ["One for each side", "8 sides", "8 rectangles"],
        tw("How many triangles are in the net of an octagonal-based pyramid?", "8", ["One for each side of the base", "8 sides", "8 triangles"])),
   item("LO2", "A net has a square and four triangles. What does it make?", "A square-based pyramid",
        ["One polygon, the rest triangles", "Triangles meet at the apex", "A square-based pyramid"],
        tw("A net has two squares and four rectangles. What does it make?", "A cuboid (a square-based prism)", ["Two congruent squares", "Rectangles join them", "A cuboid"])),
   item("LO1", "A prism is 5 cm long. Its cross-section is a triangle with sides 2 cm, 3 cm and 4 cm. What size are the rectangles in its net?", "2 by 5, 3 by 5, 4 by 5 (cm)",
        ["5 cm long", "2, 3 and 4 cm wide", "2 by 5, 3 by 5, 4 by 5"],
        tw("A prism is 8 cm long. Its cross-section is a square of side 3 cm. What size are the rectangles in its net?", "Four 3 cm by 8 cm", ["8 cm long", "All 3 cm wide", "Four 3 by 8"])),
   item("LO2", "Use the diagram. Will this net fold into a triangular prism? Explain.", "No: both triangles are above the strip, so they fold onto the same end.",
        ["Find the ends", "Both above", "No"],
        tw("Use the diagram. Will this net fold into a triangular prism? Explain.", "Yes: one triangle is above the strip and one below.", ["Find the ends", "One above, one below", "Yes"], OKTRI2), BADTRI)],
  "silver": [
   item("LO1", "Use the diagram. Describe the faces of the L-shaped prism this net makes.", "2 L shapes and 6 rectangles: 8 faces",
        ["2 L-shaped ends", "6 rectangles", "8 faces"],
        tw("Describe the net of a T-shaped prism (the T has 8 sides).", "2 T shapes and 8 rectangles", ["2 ends", "8 rectangles", "10 faces"]), LN),
   item("LO1", "A prism is 10 cm long. Its cross-section is a regular pentagon with sides 4 cm. Find the total area of the rectangles in its net.", "200 cm²",
        ["5 rectangles, each 4 by 10", "One: 40 cm²", "5 × 40 = 200 cm²"],
        tw("A prism is 12 cm long. Its cross-section is a regular hexagon with sides 2 cm. Find the total area of the rectangles in its net.", "144 cm²", ["6 rectangles, 2 by 12", "24 cm² each", "144 cm²"])),
   item("LO2", "A prism's net has rectangles 6 by 10, 8 by 10 and 10 by 10 (cm). Describe the cross-section and the length of the prism.", "A triangle with sides 6, 8 and 10 cm; 10 cm long",
        ["Widths: the sides", "6, 8, 10 cm", "All 10 cm long"],
        tw("A prism's net has five rectangles, each 2 cm by 9 cm. Describe the cross-section and the length.", "A pentagon with sides of 2 cm; 9 cm long", ["Five sides of 2 cm", "A pentagon", "9 cm long"])),
   item("LO2", "A net has 2 congruent octagons. How many rectangles must it have to make a prism, and how many vertices will the prism have?", "8 rectangles; 16 vertices",
        ["One rectangle per side", "8 rectangles", "8 + 8 = 16 vertices"],
        tw("A pyramid's net has 7 triangles. How many vertices will it have?", "8", ["7-sided base", "7 corners + apex", "8"])),
   item("LO1", "A triangular prism's net is cut from a strip of 3 rectangles 15 cm wide in total, and 10 cm long. The triangles are equilateral. How long is each side of a triangle?", "5 cm",
        ["The strip's width is the perimeter of the cross-section", "15 cm for 3 equal sides", "5 cm"],
        tw("A square-based prism's strip of rectangles is 24 cm wide. How long is each side of the square?", "6 cm", ["Perimeter = 24", "4 equal sides", "6 cm"]))],
  "gold": [
   item("LO2", "A triangular prism's net has its three rectangles in a row. In how many different ways can the two triangles be attached so that it folds? (One above the strip and one below, on any rectangle.)", "9",
        ["Top triangle: 3 rectangles to choose from", "Bottom triangle: 3 rectangles", "3 × 3 = 9"],
        tw("For a square-based prism (cuboid) with its four side rectangles in a row, how many ways can the two square ends be attached, one above and one below?", "16", ["4 choices on top", "4 below", "16"])),
   item("LO1", "Explain why the rectangles in a prism's net all have the same length.", "Each joins the two ends, so each runs the whole length of the prism.",
        ["The rectangles join the two ends", "They run from one end to the other", "So they're all the prism's length"],
        tw("Explain why the triangles in a regular pyramid's net all meet at a point when folded.", "Each triangle's top vertex is the apex, which they all share.", ["Each triangle has a vertex at the apex", "They share it", "So they meet at one point"])),
   item("LO2", "A net has 2 congruent shapes and 9 rectangles. How many faces, edges and vertices does the shape have?", "11 faces, 27 edges, 18 vertices",
        ["9-sided cross-section", "F = 11, E = 27, V = 18", "Check: 11 + 18 − 27 = 2"],
        tw("A pyramid's net has 10 faces. How many edges and vertices does the pyramid have?", "18 edges, 10 vertices", ["9-sided base", "E = 18", "V = 10"])),
   item("LO1", "Ben says a prism's net has a total area of 112 cm². Its ends are rectangles 4 cm by 2 cm, and it is 6 cm long. Is Ben right?", "No: ends 2 × 8 = 16, strip 12 × 6 = 72, total 88 cm²",
        ["Ends: 2 × 4 × 2 = 16", "Strip: (4 + 2 + 4 + 2) × 6 = 72", "16 + 72 = 88 cm², so the claim is wrong"],
        tw("A prism is 5 cm long and its cross-section is a 3 by 2 rectangle. Find the total area of its net.", "62 cm²", ["Ends 2 × 6 = 12", "Strip 10 × 5 = 50", "62 cm²"])),
   item("LO2", "Can a net with 2 congruent pentagons and 4 rectangles fold into a prism? Explain.", "No: a pentagon has 5 sides, so 5 rectangles are needed; there would be a gap.",
        ["One rectangle per side", "Need 5", "No"],
        tw("Can a net with a hexagon and 5 triangles fold into a pyramid? Explain.", "No: it needs 6 triangles, one for each side.", ["One triangle per side", "Need 6", "No"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Describe the net of a pentagonal prism.", "a": "2 pentagons and 5 rectangles"},
           {"q": "A net has a square and four triangles. What does it make?", "a": "A square-based pyramid"}],
 "exitB": [{"q": "How many rectangles are in the net of a hexagonal prism?", "a": "6"},
           {"q": "Why won't a triangular prism's net fold if both triangles are on the same side of the strip?", "a": "They fold onto the same end"}],
 "plenary": {"q": "How can you tell from a net whether it makes a prism?",
   "follow": "Next lesson: surface area of prisms.",
   "graph": OKTRI2,
   "notes": "Two congruent ends, one on each side of a strip of rectangles; every rectangle as long as the prism."},
}
save(Ld, "u14-l6")
