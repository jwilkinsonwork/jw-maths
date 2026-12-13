# Builds u14-l7.json: Year 8 Unit 14 Lesson 7, Surface area of prisms
# L.O.1 the faces of a prism: rectangles side × length, two ends; surface area from the faces or the net
# L.O.2 connect the perimeter of the cross-section to the net: surface area = 2 × area of the cross-section + perimeter × length
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import prism, cuboid, prismnet, prismnet_faces
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
CS = "#9DBDFC"
def area(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2
def per(p): return sum(math.dist(p[i], p[(i + 1) % len(p)]) for i in range(len(p)))
def sa(p, L): return 2 * area(p) + per(p) * L
def lab_prism(poly, L, edges, Llab, **o):
    """a prism with some cross-section edges labelled (edge i of the front end) and its length labelled"""
    pp = poly if sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))) > 0 else poly[::-1]
    n = len(poly); cx = sum(p[0] for p in pp) / n; cz = sum(p[1] for p in pp) / n
    labs = [{"e": [i, (i + 1) % n], "t": t, "ref": [cx, 0, cz]} for i, t in edges] + [{"e": [Llab[0], Llab[0] + n], "t": Llab[1]}]
    return prism(poly, L, labs=labs, hf=[0], **o)
def dim_net(poly, L, a=0, unit="cm", show_area=False):
    """a prism's net with each rectangle's width written in it and the length on the left"""
    F = prismnet_faces(poly, L, a); n = len(poly)
    w = [math.dist(poly[i], poly[(i + 1) % n]) for i in range(n)]
    labs = [f"{num(round(w[i] * L, 2))}" if show_area else f"{num(round(w[i], 2))}" for i in range(n)] + ([f"{num(area(poly))}"] * 2 if show_area else ["", ""])
    return {"net": {"faces": F, "labs": labs, "fc": {n: CS, n + 1: CS}, "dims": [{"a": [0, -L], "b": [0, 0], "t": f"{num(L)} {unit}"}], "fsz": 0.9}}

RT = [[0, 0], [4, 0], [0, 3]]                      # sides 4, 5, 3; area 6; perimeter 12
ISO = [[0, 0], [6, 0], [3, 4]]                     # 6, 5, 5; area 12; perimeter 16
ISO8 = [[0, 0], [8, 0], [4, 3]]                    # 8, 5, 5; area 12; perimeter 18
TRAP = [[0, 0], [8, 0], [5, 4], [3, 4]]            # 8, 5, 2, 5; area 20; perimeter 20
LSH = [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]]  # area 14; perimeter 18
assert (area(RT), per(RT), sa(RT, 10)) == (6, 12, 132) and (area(ISO), per(ISO), sa(ISO, 8)) == (12, 16, 152)
assert sa(ISO8, 10) == 204 and (area(TRAP), per(TRAP), sa(TRAP, 5)) == (20, 20, 140) and (area(LSH), per(LSH), sa(LSH, 6)) == (14, 18, 136)
RTP = lab_prism(RT, 10, [(0, "4 cm"), (1, "5 cm"), (2, "3 cm")], (1, "10 cm"))
ISOP = lab_prism(ISO, 8, [(0, "6 cm"), (1, "5 cm"), (2, "5 cm")], (1, "8 cm"), texts=[])
ISO8P = lab_prism(ISO8, 10, [(0, "8 cm"), (1, "5 cm"), (2, "5 cm")], (1, "10 cm"))
TRAPN = dim_net(TRAP, 5, 1); LN = dim_net(LSH, 6, 0)
RTN = dim_net(RT, 10, 0)
RAMP = lab_prism([[0, 0], [12, 0], [12, 5]], 20, [(0, "1.2 m"), (1, "0.5 m"), (2, "1.3 m")], (1, "2 m"))

Ld = {
 "id": "U14-L7", "unit": "Year 8 · Volume and surface area of prisms", "title": "Surface area of prisms",
 "objectives": [
  {"n": "1", "short": "The faces", "head": "Adding up the faces",
   "text": "I can work out the size of every face of a prism from its cross-section and length, and add them to find its surface area.",
   "pos": "Experience visualising the faces of a prism; be able to identify the dimension of the rectangular faces of a prism from the edge lengths of the cross-section and the length of the prism; be able to calculate the surface area of a prism by considering its faces or its net", "cycle": "Part 1"},
  {"n": "2", "short": "The shortcut", "head": "Perimeter × length",
   "text": "I can use the perimeter of the cross-section to find the area of all the rectangles at once: surface area = 2 × area of the cross-section + perimeter × length.",
   "pos": "Experience connecting the perimeter of the cross-section to the net of the prism", "cycle": "Part 2"}],
 "timing": TIMING("adding up the faces", "perimeter × length"), "pace": PACE,
 "resources": "A Toblerone box (or a triangular prism net) to unfold. Calculators for the red tier. Exit ticket B slips.",
 "prereq": [
  {"title": "Area of a triangle", "remind": "Area = ½ × base × height.", "eg": "base 6, height 4: 12"},
  {"title": "Perimeter", "remind": "The total length round the outside of a shape.", "eg": "a 3-4-5 triangle: 12"},
  {"title": "Nets of prisms", "remind": "Two ends and a strip of rectangles, one per side.", "eg": "a triangular prism: 2 + 3 faces"}],
 "explore": {"title": "unwrap a prism",
  "intro": "A guided investigation, then free play. Unfold the prism, tap its faces to find their areas, and look at what the rectangles make together.",
  "prompts": ["How can you find the size of each rectangle?", "What do the rectangles make when they're laid side by side?", "How is the width of the strip linked to the cross-section?", "What's the quickest way to find the surface area?"]},
 "keywords": [KW["surface area"], KW["cross-section"], KW["prism"], KW["net"], KW["face"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L6 Nets of prisms", "q": "How many rectangles are in the net of a hexagonal prism?", "a": "6"},
  {"tag": "LAST WEEK · U14 L3 Nets of cuboids", "q": "A cuboid is 5 cm by 3 cm by 2 cm. Find the total length of its edges.", "a": "40 cm"},
  {"tag": "LAST MONTH · U12 L7 Bearing intersections", "q": "From A, B is on a bearing of 090° and C is on a bearing of 180°. What is angle BAC?", "a": "90°"},
  {"tag": "LAST YEAR · Y7 U15 L11 Adding and subtracting fractions III", "q": "Work out 1 1/2 + 2/3.", "a": "2 1/6"}],
 "cycles": [
  {"short": "The faces", "title": "Adding up the faces", "los": "Objective 1", "sectionAnim": "faces",
   "concept": {"title": "Every face of a prism",
    "points": ["A prism's surface area is the total area of its faces: the two ends, and one rectangle for each side of the cross-section.",
               "Each rectangle is a side of the cross-section by the length of the prism.",
               "The two ends are congruent: find the area of the cross-section and double it."],
    "key": "Rectangles: side × length. Ends: 2 × cross-section.",
    "graph": RTP,
    "notes": "Ends 2 × 6 = 12; rectangles 4 × 10, 5 × 10, 3 × 10 = 40 + 50 + 30 = 120; total 132 cm²."},
   "pairs": [
    {"change": "a triangular prism.",
     "method": {"title": "Surface area from the faces", "steps": [["Area of the cross-section, then double it for the two ends.", "½ × 4 × 3 = 6; 2 × 6 = 12"], ["Each rectangle: side × length.", "40, 50, 30"], ["Add them all.", "12 + 120 = 132 cm²"]]},
     "ido": {"q": "Find the surface area of this prism.", "steps": ["Ends: 2 × 6 = 12", "4 × 10 + 5 × 10 + 3 × 10 = 120", "132 cm²"], "graph": RTP},
     "wedo": {"q": "Find the surface area of this prism. The triangle's height is 4 cm.", "steps": ["Ends: 2 × 12 = 24", "6 × 8 + 5 × 8 + 5 × 8 = 128", "152 cm²"], "graph": ISOP}},
    {"change": "from the net.",
     "method": {"title": "Surface area from the net", "steps": [["The blue ends: area of the cross-section, twice.", "2 × 20 = 40"], ["Each rectangle: its width × the length.", "8 × 5, 5 × 5, 2 × 5, 5 × 5"], ["Add them all.", "40 + 40 + 25 + 10 + 25 = 140 cm²"]]},
     "ido": {"q": "This is the net of a prism 5 cm long. The cross-section is a trapezium with area 20 cm². The widths of the rectangles are shown. Find the surface area.", "steps": ["2 × 20 = 40", "40 + 25 + 10 + 25 = 100", "140 cm²"], "graph": TRAPN},
     "wedo": {"q": "This is the net of an L-shaped prism 6 cm long. The cross-section has area 14 cm². Find the surface area.", "steps": ["2 × 14 = 28", "(5 + 2 + 3 + 2 + 2 + 4) × 6 = 108", "136 cm²"], "graph": LN}},
    {"change": "a cuboid.",
     "method": {"title": "A cuboid is a prism too", "steps": [["Choose an end: 3 by 2.", "2 × 6 = 12"], ["The rectangles round the sides, each × 5.", "3 × 5, 2 × 5, 3 × 5, 2 × 5 = 50"], ["Add.", "62 cm²"]]},
     "ido": {"q": "Treat a 5 cm by 3 cm by 2 cm cuboid as a prism. Find its surface area.", "steps": ["Ends 12", "Sides 50", "62 cm²"], "graph": cuboid(5, 3, 2, hf=[5, 3])},
     "wedo": {"q": "Treat a cube with 4 cm edges as a prism. Find its surface area.", "steps": ["Ends 2 × 16 = 32", "Sides 4 × 16 = 64", "96 cm²"]}}],
   "cloze": {"text": "The {surface area} of a prism is the total area of its faces. Each rectangle is a side of the {cross-section} × the {length} of the prism. The two ends are {congruent}.",
             "extra": ["volume", "height", "different"]},
   "mcqs": [
    {"q": "A prism is 10 cm long. One side of its cross-section is 4 cm. What is the area of the rectangle on that side?", "opts": ["40 cm²", "14 cm²", "4 cm²", "400 cm²"], "ans": "A",
     "why": ["✓ 4 × 10", "That's 4 + 10", "Forgot the length", "10 × 10 × 4"], "notes": ""},
    {"q": "A triangular prism has ends of area 6 cm² and rectangles of 40, 50 and 30 cm². What is its surface area?", "opts": ["132 cm²", "126 cm²", "120 cm²", "720 cm²"], "ans": "A",
     "why": ["✓ 12 + 120", "Only one end", "No ends", "Multiplied"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Find the surface area of a triangular prism: ends of area 6 cm², rectangles 40, 50 and 30 cm².",
     "lines": ["40 + 50 + 30 = 120", "+ 6 = 126 cm²"], "wrong": 1,
     "why": "A prism has two ends, not one: 120 + 2 × 6 = 132 cm².",
     "fix": ["40 + 50 + 30 = 120", "+ 2 × 6 = 132 cm²"],
     "graph": RTP, "notes": "Count the faces first: 5."}],
   "activity": {"title": "Adding up the faces", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. The triangle has a height of 3 cm. Find the area of one triangular end.", "a": "12 cm²"},
       {"q": "Use the diagram. Find the area of the rectangle the prism stands on.", "a": "80 cm²"},
       {"q": "Use the diagram. Find the surface area of the prism.", "a": "204 cm²"}],
     "yellow": [
       {"q": "A triangular prism has ends of area 15 cm² and rectangles of 40 cm², 50 cm² and 30 cm². Find its surface area.", "a": "150 cm²"},
       {"q": "A prism's cross-section is a right-angled triangle with sides 6 cm, 8 cm and 10 cm. Find the area of one end.", "a": "24 cm²"},
       {"q": "The same prism is 5 cm long. Find its surface area.", "a": "168 cm²"}],
     "red": [
       {"q": "A prism's cross-section is a trapezium with parallel sides 10 cm and 4 cm, height 4 cm and slanting sides 5 cm. The prism is 12 cm long. Find its surface area.", "a": "344 cm²"},
       {"q": "A prism's cross-section is an equilateral triangle with sides 6 cm and an area of 15.6 cm². It is 10 cm long. Find its surface area.", "a": "211.2 cm²"},
       {"q": "A triangular prism has a surface area of 132 cm². Its ends each have an area of 6 cm². It is 10 cm long. What is the perimeter of its cross-section?", "a": "12 cm"}]},
    "graph": {"tier": "green", **ISO8P}},
   "hinge": {"q": "A prism's cross-section has area 8 cm² and sides 4, 4, 5 and 3 cm. It is 2 cm long. What is its surface area?", "opts": ["48 cm²", "40 cm²", "32 cm²", "52 cm²"], "ans": "A",
    "why": ["✓ 16 + 16 × 2", "Only one end", "Forgot the ends", "Added instead of multiplied"], "fs": "24", "notes": ""}},
  {"short": "The shortcut", "title": "Perimeter × length", "los": "Objective 2", "sectionAnim": "strip",
   "concept": {"title": "The rectangles make one big rectangle",
    "points": ["Put the rectangles side by side: they make one long strip, as wide as the perimeter of the cross-section and as long as the prism.",
               "So the rectangles together have area perimeter × length.",
               "Surface area = 2 × area of the cross-section + perimeter × length."],
    "key": "SA = 2A + PL",
    "graph": RTN,
    "notes": "Strip: (4 + 5 + 3) × 10 = 120; ends 12; total 132 cm²."},
   "pairs": [
    {"change": "the strip.",
     "method": {"title": "The strip of rectangles", "steps": [["Find the perimeter of the cross-section.", "4 + 5 + 3 = 12 cm"], ["The strip is the perimeter by the length.", "12 by 10"], ["Area of all the rectangles.", "120 cm²"]]},
     "ido": {"q": "Find the total area of the rectangles in this net.", "steps": ["P = 12 cm", "12 by 10", "120 cm²"], "graph": RTN},
     "wedo": {"q": "An L-shaped prism's cross-section has a perimeter of 18 cm. It is 6 cm long. Find the total area of its rectangles.", "steps": ["P = 18 cm", "18 by 6", "108 cm²"], "graph": LN}},
    {"change": "the shortcut.",
     "method": {"title": "SA = 2A + PL", "steps": [["Area of the cross-section, doubled.", "2 × 14 = 28"], ["Perimeter × length.", "18 × 6 = 108"], ["Add.", "136 cm²"]]},
     "ido": {"q": "A prism's cross-section has area 14 cm² and perimeter 18 cm. It is 6 cm long. Find its surface area.", "steps": ["28", "108", "136 cm²"]},
     "wedo": {"q": "A prism's cross-section has area 20 cm² and perimeter 20 cm. It is 5 cm long. Find its surface area.", "steps": ["40", "100", "140 cm²"]}},
    {"change": "working backwards.",
     "method": {"title": "Finding the length", "steps": [["Take away the two ends.", "136 − 28 = 108"], ["That's the strip: perimeter × length.", "18 × L = 108"], ["Divide.", "L = 6 cm"]]},
     "ido": {"q": "A prism has surface area 136 cm². Its cross-section has area 14 cm² and perimeter 18 cm. How long is it?", "steps": ["108", "18 × L = 108", "6 cm"]},
     "wedo": {"q": "A prism has surface area 152 cm². Its cross-section has area 12 cm² and perimeter 16 cm. How long is it?", "steps": ["128", "16 × L = 128", "8 cm"]}}],
   "cloze": {"text": "The rectangles of a prism's net make one strip. Its width is the {perimeter} of the cross-section and its length is the {length} of the prism. Surface area = 2 × {area} of the cross-section + perimeter × length.",
             "extra": ["volume", "height", "diameter"]},
   "mcqs": [
    {"q": "A prism's cross-section has a perimeter of 15 cm. The prism is 8 cm long. What is the total area of its rectangles?", "opts": ["120 cm²", "23 cm²", "60 cm²", "240 cm²"], "ans": "A",
     "why": ["✓ 15 × 8", "Added", "Halved", "Doubled"], "notes": ""},
    {"q": "Which is the surface area of a prism? (A = area of cross-section, P = perimeter, L = length)", "opts": ["2A + PL", "A + PL", "2A × L", "P × L"], "ans": "A",
     "why": ["✓ Two ends + the strip", "Only one end", "That's twice the volume", "Only the rectangles"], "notes": ""}],
   "miscons": [
    {"who": "Ben", "task": "A prism's cross-section has area 10 cm² and perimeter 14 cm. It is 5 cm long. Find its surface area.",
     "lines": ["2 × 10 = 20", "20 × 5 = 100 cm²"], "wrong": 1,
     "why": "The length multiplies the perimeter (the strip of rectangles), not the ends. 2 × 10 + 14 × 5 = 20 + 70 = 90 cm².",
     "fix": ["2 × 10 = 20", "20 + 14 × 5 = 90 cm²"],
     "graph": None, "notes": "100 cm³ is the volume: next week."}],
   "activity": {"title": "Perimeter × length", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the perimeter of the cross-section.", "a": "20 cm"},
       {"q": "Use the diagram. Find the total area of the rectangles.", "a": "100 cm²"},
       {"q": "Use the diagram. The cross-section has area 20 cm². Find the surface area.", "a": "140 cm²"}],
     "yellow": [
       {"q": "A prism's cross-section has perimeter 15 cm. It is 8 cm long. Find the total area of its rectangles.", "a": "120 cm²"},
       {"q": "A prism's cross-section has area 10 cm² and perimeter 14 cm. It is 5 cm long. Find its surface area.", "a": "90 cm²"},
       {"q": "A hexagonal prism's cross-section is a regular hexagon with sides 4 cm and area 41.6 cm². It is 10 cm long. Find its surface area.", "a": "323.2 cm²"}],
     "red": [
       {"q": "A prism has surface area 200 cm². Its cross-section has area 20 cm² and perimeter 16 cm. How long is it?", "a": "10 cm"},
       {"q": "A prism has surface area 98 cm². It is 7 cm long and its cross-section has perimeter 12 cm. Find the area of its cross-section.", "a": "7 cm²"},
       {"q": "Two cubes with 3 cm edges are glued face to face. Find the surface area of the new prism.", "a": "90 cm²"}]},
    "graph": {"tier": "green", **TRAPN}},
   "problem": {"title": "Painting a ramp",
    "context": "A wooden ramp is a triangular prism 2 m wide. Its ends are right-angled triangles with base 1.2 m, height 0.5 m and slope 1.3 m. Every face is painted except the bottom.",
    "question": "(a) Find the area of one triangular end. (b) Find the area of the sloping top. (c) Find the total area that is painted.",
    "think": ["Area of a triangle = ½ × base × height.", "The slope rectangle is 1.3 m by 2 m.", "Painted: two ends, the slope and the upright back (0.5 m by 2 m)."],
    "graph": RAMP,
    "answer": ["(a) ½ × 1.2 × 0.5 = 0.3 m².", "(b) 1.3 × 2 = 2.6 m².", "(c) 2 × 0.3 + 2.6 + 0.5 × 2 = 0.6 + 2.6 + 1 = 4.2 m²."],
    "notes": "The bottom (1.2 × 2 = 2.4 m²) isn't painted."},
   "hinge": {"q": "A prism has surface area 100 cm². Its ends have area 10 cm² each and its cross-section's perimeter is 16 cm. How long is it?", "opts": ["5 cm", "6.25 cm", "5.6 cm", "8 cm"], "ans": "A",
    "why": ["✓ (100 − 20) ÷ 16", "Forgot to take away the ends", "Took away only one end", "No"], "fs": "24", "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the surface area of the prism.", "132 cm²",
        ["Ends: 2 × ½ × 4 × 3 = 12", "Rectangles: 40 + 50 + 30 = 120", "132 cm²"],
        tw("Use the diagram. The triangle has height 4 cm. Find the surface area.", "152 cm²", ["Ends 24", "48 + 40 + 40 = 128", "152 cm²"], ISOP), RTP),
   item("LO1", "A prism is 9 cm long. One side of its cross-section is 4 cm. Find the area of the rectangle on that side.", "36 cm²",
        ["Side × length", "4 × 9", "36 cm²"],
        tw("A prism is 12 cm long. One side of its cross-section is 2.5 cm. Find the area of that rectangle.", "30 cm²", ["Side × length", "2.5 × 12", "30 cm²"])),
   item("LO2", "A prism's cross-section has perimeter 20 cm. It is 7 cm long. Find the total area of its rectangles.", "140 cm²",
        ["Strip: perimeter × length", "20 × 7", "140 cm²"],
        tw("A prism's cross-section has perimeter 13 cm. It is 10 cm long. Find the total area of its rectangles.", "130 cm²", ["Perimeter × length", "13 × 10", "130 cm²"])),
   item("LO2", "A prism's cross-section has area 9 cm² and perimeter 12 cm. It is 10 cm long. Find its surface area.", "138 cm²",
        ["2 × 9 = 18", "12 × 10 = 120", "138 cm²"],
        tw("A prism's cross-section has area 5 cm² and perimeter 10 cm. It is 4 cm long. Find its surface area.", "50 cm²", ["10", "40", "50 cm²"])),
   item("LO1", "Explain why a prism's net has two congruent ends.", "The cross-section is the same all the way through, so the faces at both ends are the same shape and size.",
        ["Same cross-section all the way", "Both ends are that cross-section", "Congruent"],
        tw("Explain why every rectangle in a prism's net is as long as the prism.", "Each one joins the two ends, so it runs the whole length.", ["Joins the ends", "Runs the whole length", "Same length"]))],
  "silver": [
   item("LO1", "Use the diagram. Find the surface area of the L-shaped prism. (Cross-section area 14 cm².)", "136 cm²",
        ["Ends 28", "Rectangles (5 + 2 + 3 + 2 + 2 + 4) × 6 = 108", "136 cm²"],
        tw("Use the diagram. Find the surface area of this prism. (Cross-section area 20 cm².)", "140 cm²", ["Ends 40", "(8 + 5 + 2 + 5) × 5 = 100", "140 cm²"], TRAPN), LN),
   item("LO1", "A prism's cross-section is a right-angled triangle with sides 5, 12 and 13 cm. The prism is 10 cm long. Find its surface area.", "360 cm²",
        ["Ends 2 × 30 = 60", "Strip 30 × 10 = 300", "360 cm²"],
        tw("A prism's cross-section is a right-angled triangle with sides 9, 12 and 15 cm. It is 4 cm long. Find its surface area.", "252 cm²", ["Ends 2 × 54 = 108", "36 × 4 = 144", "252 cm²"])),
   item("LO2", "A prism has surface area 210 cm². Its cross-section has area 15 cm² and perimeter 18 cm. How long is it?", "10 cm",
        ["210 − 30 = 180", "18 × L = 180", "10 cm"],
        tw("A prism has surface area 94 cm². Its cross-section has area 12 cm² and perimeter 14 cm. How long is it?", "5 cm", ["94 − 24 = 70", "14L = 70", "5 cm"])),
   item("LO2", "A tent (with a floor) is a triangular prism 3 m long. Its ends have base 2 m, sloping sides 1.7 m and height 1.4 m. Find the area of material.", "19 m²",
        ["Ends 2 × ½ × 2 × 1.4 = 2.8", "Strip (2 + 1.7 + 1.7) × 3 = 16.2", "2.8 + 16.2 = 19 m²"],
        tw("A tent with no floor is a triangular prism 2 m long. Its ends have base 2 m, slopes 1.5 m and height 1.1 m. Find the area of material.", "8.2 m²", ["Ends 2 × 1.1 = 2.2", "Slopes 2 × 1.5 × 2 = 6", "8.2 m²"])),
   item("LO1", "A cuboid 8 cm by 3 cm by 2 cm is treated as a prism with 3 by 2 ends. Use SA = 2A + PL to find its surface area.", "92 cm²",
        ["A = 6, P = 10, L = 8", "12 + 80", "92 cm²"],
        tw("A cube with 5 cm edges: use SA = 2A + PL.", "150 cm²", ["A = 25, P = 20, L = 5", "50 + 100", "150 cm²"]))],
  "gold": [
   item("LO2", "Two prisms are both 10 cm long. One has a 4 cm square cross-section; the other a 2 cm by 8 cm rectangle. Which has the larger surface area, and by how much?", "The 2 by 8: 232 vs 192 cm², 40 cm² more",
        ["Square: 2 × 16 + 16 × 10 = 192", "Rectangle: 2 × 16 + 20 × 10 = 232", "40 cm² more"],
        tw("Same cross-section area, longer perimeter: what happens to the surface area of prisms of the same length?", "It is bigger: PL grows while 2A stays the same", ["2A the same", "PL bigger", "SA bigger"])),
   item("LO2", "A prism is cut in half along its length (parallel to its ends). Explain why the two halves' surface areas add up to more than the original's.", "The cut makes two new end faces: the total goes up by 2 × the cross-section's area.",
        ["Strip shared between the halves", "Original ends still there", "+ 2A for the new faces"],
        tw("A 10 cm prism with cross-section area 6 cm² and perimeter 12 cm is cut into two 5 cm prisms. Find the total surface area of the pieces.", "144 cm²", ["Each: 12 + 60 = 72", "Two: 144", "(original 132 + 12)"])),
   item("LO1", "A prism's cross-section is an isosceles triangle with base 10 cm and equal sides 13 cm. It is 20 cm long. Find its surface area. (Hint: the triangle's height is 12 cm.)", "840 cm²",
        ["Ends 2 × ½ × 10 × 12 = 120", "Strip 36 × 20 = 720", "840 cm²"],
        tw("A prism's cross-section is an isosceles triangle with base 16 cm, equal sides 10 cm and height 6 cm. It is 5 cm long. Find its surface area.", "276 cm²", ["Ends 2 × 48 = 96", "36 × 5 = 180", "276 cm²"])),
   item("LO2", "A prism's surface area is 250 cm² and it is 10 cm long. Its cross-section is a square. How long is each side of the square?", "5 cm",
        ["2s² + 4 × s × 10 = 250", "Try s = 4: 32 + 160 = 192 ✗; s = 5: 50 + 200 = 250 ✓", "5 cm"],
        tw("A prism 6 cm long has a square cross-section and surface area 128 cm². Find the side of the square.", "4 cm", ["2s² + 24s = 128", "Try s = 4: 32 + 96 = 128 ✓", "4 cm"])),
   item("LO1", "A box for a chocolate bar is a triangular prism. Its ends are equilateral triangles with sides 4 cm and height 3.5 cm. It is 20 cm long. Card costs 1p per 10 cm². How much does the card for one box cost?", "25.4p (254 cm² of card)",
        ["Ends 2 × 7 = 14", "Strip 12 × 20 = 240; total 254 cm²", "254 ÷ 10 = 25.4p"],
        tw("For the same box, how much card is needed for 50 boxes, in m²?", "1.27 m²", ["254 × 50 = 12 700 cm²", "1 m² = 10 000 cm²", "1.27 m²"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A prism's cross-section has area 6 cm² and perimeter 12 cm. It is 10 cm long. Find its surface area.", "a": "132 cm²"},
           {"q": "What does the strip of rectangles in a prism's net measure?", "a": "Perimeter of the cross-section by the length"}],
 "exitB": [{"q": "A prism is 5 cm long. One side of its cross-section is 3 cm. Find the area of that rectangle.", "a": "15 cm²"},
           {"q": "A prism's cross-section has area 4 cm² and perimeter 10 cm. It is 3 cm long. Find its surface area.", "a": "38 cm²"}],
 "plenary": {"q": "Why does surface area = 2 × area of the cross-section + perimeter × length work for every prism?",
   "follow": "Next lesson: cylinders.",
   "graph": RTN,
   "notes": "Two congruent ends; the rectangles fit into one strip as wide as the perimeter and as long as the prism."},
}
del Ld["cycles"][1]["miscons"][0]["graph"]
save(Ld, "u14-l7")
