# Builds u14-l11.json: Year 8 Unit 14 Lesson 11, Volume of prisms
# L.O.1 picture a prism as layers of its cross-section; understand why V = area of cross-section × length
# L.O.2 find the volume of a prism (triangles, compound shapes, cylinders); change lengths to hit a target volume
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import prism, prism_slice, cylinder, voxels
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def TRI(b, h, L, s=0.7, slices=True, lab=None):
    """A right-angled triangular prism: base b, height h (cross-section at the front), length L going back."""
    poly = [(0, 0), (b * s, 0), (0, h * s)]
    labs = [{"e": [0, 1], "t": f"{num(b)} cm"}, {"e": [2, 0], "t": f"{num(h)} cm"}, {"e": [1, 4], "t": lab or f"{num(L)} cm"}]
    ex = [prism_slice(poly, y * s, fill="#3E7BFA", op=0.18) for y in range(1, int(L))] if slices else []
    return prism(poly, L * s, labs=labs, hf=[0], **({"extra": ex} if ex else {}))
def LP(a, b, c, d, L, s=0.7):
    """A prism with an L-shaped cross-section: a slab a long and b high, an upright c wide reaching height d; length L."""
    poly = [(0, 0), (a * s, 0), (a * s, b * s), (c * s, b * s), (c * s, d * s), (0, d * s)]
    labs = [{"e": [0, 1], "t": f"{a} cm"}, {"e": [1, 2], "t": f"{b} cm"}, {"e": [5, 0], "t": f"{d} cm"}, {"e": [4, 5], "t": f"{c} cm"}, {"e": [1, 7], "t": f"{L} cm"}]
    return prism(poly, L * s, labs=labs, hf=[0])
def larea(a, b, c, d): return a * b + c * (d - b)
def CY(r, h, s=0.5, rl=None, hl=None): return cylinder(r * s, h * s, rl=rl or f"{num(r)} cm", hl=hl or f"{num(h)} cm")
def AREA(poly_n, L, area, s=0.9):
    """A regular-polygon prism with the cross-section shaded and its area given in the question."""
    from draw14 import nprism
    return nprism(poly_n, r=1.6, L=L * 0.5, hf=[0], el2=[{"e": [1, 1 + poly_n], "t": f"{L} cm"}])
P = lambda x, d=1: round(x, d)
assert larea(4, 2, 2, 5) == 14 and larea(6, 2, 3, 5) == 21 and larea(5, 2, 2, 5) == 16 and larea(6, 1, 2, 4) == 12
assert P(math.pi * 9 * 10) == 282.7 and P(math.pi * 4 * 7) == 88.0 and P(math.pi * 16 * 5) == 251.3 and P(math.pi * 9 * 4) == 113.1

T436 = TRI(4, 3, 5)
TANKV = prism([(0, 3), (4, 3), (2, 0)], 8, labs=[{"e": [0, 1], "t": "40 cm"}, {"e": [1, 4], "t": "2 m"}], hf=[0],
              extra=[{"p": [[2, 0, 3], [2, 0, 0]], "fill": "#23264A", "op": 1}])

Ld = {
 "id": "U14-L11", "unit": "Year 8 · Volume and surface area of prisms", "title": "Volume of prisms",
 "objectives": [
  {"n": "1", "short": "Layers", "head": "Layers of cross-sections",
   "text": "I can picture a prism as layers of its cross-section, and explain why its volume is the area of the cross-section × its length.",
   "pos": "Experience visualising prisms as layers of cross sections; understand why the volume of a prism is the cross-sectional area multiplied by its length", "cycle": "Part 1"},
  {"n": "2", "short": "Volume", "head": "Finding the volume of a prism",
   "text": "I can find the volume of any prism, including a cylinder, and change its lengths to make a target volume.",
   "pos": "Be able to find the volume of a prism", "cycle": "Part 2"}],
 "timing": TIMING("layers of cross-sections", "finding the volume of a prism"), "pace": PACE,
 "resources": "Multilink cubes or card triangles to stack (optional). Calculators for Part 2. Exit ticket B slips.",
 "prereq": [
  {"title": "Area of a triangle", "remind": "½ × base × height.", "eg": "base 4, height 3: 6 cm²"},
  {"title": "Area of a circle", "remind": "π × radius².", "eg": "r = 3: 9π ≈ 28.3 cm²"},
  {"title": "Volume of a cuboid", "remind": "length × width × height.", "eg": "5 × 4 × 3 = 60 cm³"}],
 "explore": {"title": "slice a prism",
  "intro": "A guided investigation, then free play. Drag the corner of the cross-section to change its area, and drag the length bar to add slices. Drag the 3-D view to turn it round.",
  "prompts": ["What is the volume of one 1 cm slice?", "How many slices are there?", "Why does area × length give the volume?", "How can you change the prism to make a target volume?"]},
 "keywords": [KW["prism"], KW["cross-section"], KW["volume"], KW["cylinder"], KW["formula"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L10 Volume of cuboids", "q": "A cuboid is 6 cm by 4 cm by 5 cm. Find its volume.", "a": "120 cm³"},
  {"tag": "LAST WEEK · U14 L7 Surface area of prisms", "q": "A cube has edges of 3 cm. Find its surface area.", "a": "54 cm²"},
  {"tag": "LAST MONTH · U13 L3 Circumference", "q": "A circle has a radius of 5 cm. Find its circumference in terms of π.", "a": "10π cm"},
  {"tag": "LAST YEAR · Y7 U16 L3 Equivalent ratios", "q": "Write 12 : 18 in its simplest form.", "a": "2 : 3"}],
 "cycles": [
  {"short": "Layers", "title": "Layers of cross-sections", "los": "Objective 1", "sectionAnim": "slices",
   "concept": {"title": "A prism is a stack of slices",
    "points": ["A prism has the same cross-section all the way through.",
               "Cut it into 1 cm slices: each slice has a volume of (area of the cross-section) × 1.",
               "So volume = area of cross-section × length. A cuboid is a prism too: its cross-section is a rectangle."],
    "key": "V = area of cross-section × length",
    "graph": T436,
    "notes": "Cross-section ½ × 4 × 3 = 6 cm². 5 slices of 6 cm³: 30 cm³."},
   "pairs": [
    {"change": "slices.",
     "method": {"title": "Slice by slice", "steps": [["Find the area of the cross-section.", "½ × 4 × 3 = 6 cm²"], ["Each 1 cm slice has that volume.", "6 cm³"], ["Multiply by the number of slices: the length.", "6 × 5 = 30 cm³"]]},
     "ido": {"q": "Find the volume of this triangular prism.", "steps": ["½ × 4 × 3 = 6 cm²", "5 slices", "30 cm³"], "graph": T436},
     "wedo": {"q": "Find the volume of this triangular prism.", "steps": ["½ × 6 × 4 = 12 cm²", "3 slices", "36 cm³"], "graph": TRI(6, 4, 3, s=0.6)}},
    {"change": "a given area.",
     "method": {"title": "Using V = A × l", "steps": [["Find the cross-section: the face that is the same all the way through.", "the shaded end"], ["Volume = area × length.", "15 × 8"], ["Give the units.", "120 cm³"]]},
     "ido": {"q": "The shaded cross-section has an area of 15 cm². The prism is 8 cm long. Find its volume.", "steps": ["V = A × l", "15 × 8", "120 cm³"], "graph": AREA(5, 8, 15)},
     "wedo": {"q": "The shaded cross-section has an area of 24 cm². The prism is 7 cm long. Find its volume.", "steps": ["V = A × l", "24 × 7", "168 cm³"], "graph": AREA(6, 7, 24)}},
    {"change": "a compound cross-section.",
     "method": {"title": "Compound cross-sections", "steps": [["Split the cross-section into rectangles.", "4 × 2 + 2 × 3 = 14 cm²"], ["Multiply by the length.", "14 × 5"], ["Give the units.", "70 cm³"]]},
     "ido": {"q": "Find the volume of this prism.", "steps": ["4 × 2 + 2 × 3 = 14 cm²", "× 5", "70 cm³"], "graph": LP(4, 2, 2, 5, 5)},
     "wedo": {"q": "Find the volume of this prism.", "steps": ["6 × 2 + 3 × 3 = 21 cm²", "× 4", "84 cm³"], "graph": LP(6, 2, 3, 5, 4, s=0.6)}}],
   "cloze": {"text": "A prism has the same {cross-section} all the way through. Each 1 cm slice has a volume equal to the {area} of the cross-section. So the volume is the area × the {length}.",
             "extra": ["perimeter", "net", "width"]},
   "mcqs": [
    {"q": "A prism has a cross-section of area 12 cm² and a length of 10 cm. What is its volume?", "opts": ["120 cm³", "22 cm³", "1200 cm³", "120 cm²"], "ans": "A",
     "why": ["✓ 12 × 10", "Added", "Multiplied by 100", "Volume is in cm³"], "notes": ""},
    {"q": "Which face of a prism is its cross-section?", "opts": ["The face that is the same all the way through", "The biggest face", "The face it stands on", "Any rectangle"], "ans": "A",
     "why": ["✓ The end face", "Not always", "Only if it stands on its end", "The rectangles are the sides"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "Find the volume of this triangular prism.",
     "lines": ["4 × 3 × 5", "= 60 cm³"], "wrong": 0,
     "why": "The cross-section is a triangle, so its area is ½ × 4 × 3 = 6 cm², not 12. Volume = 6 × 5 = 30 cm³: half of a 4 × 3 × 5 cuboid.",
     "fix": ["Area: ½ × 4 × 3 = 6 cm²", "6 × 5 = 30 cm³"],
     "graph": T436, "notes": "The triangular prism is half of a cuboid."}],
   "activity": {"title": "Layers of cross-sections", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the area of the triangular cross-section?", "a": "12 cm²"},
       {"q": "Use the diagram. How many 1 cm slices are there?", "a": "5"},
       {"q": "Use the diagram. What is the volume of the prism?", "a": "60 cm³"}],
     "yellow": [
       {"q": "A prism has a cross-section of area 18 cm² and is 7 cm long. Find its volume.", "a": "126 cm³"},
       {"q": "A triangular prism: the triangle has base 5 cm and height 4 cm, and the prism is 9 cm long. Find its volume.", "a": "90 cm³"},
       {"q": "A prism is cut into 1 cm slices. Each slice has a volume of 9 cm³ and there are 7 slices. Find its volume.", "a": "63 cm³"}],
     "red": [
       {"q": "A cuboid 5 cm long, 4 cm wide and 3 cm high is a prism of length 5 cm. What is the area of its cross-section?", "a": "12 cm²"},
       {"q": "A prism has a cross-section of 15 cm². Its length goes from 4 cm to 8 cm. By how much does its volume increase?", "a": "60 cm³"},
       {"q": "A prism's cross-section is a right-angled triangle with shorter sides 6 cm and 8 cm. It is 10 cm long. Find its volume.", "a": "240 cm³"}]},
    "graph": {"tier": "green", **TRI(6, 4, 5, s=0.6)}},
   "hinge": {"q": "A triangular prism: the triangle has base 6 cm and height 4 cm, and the prism is 10 cm long. What is its volume?", "opts": ["120 cm³", "240 cm³", "20 cm³", "60 cm³"], "ans": "A", "fs": "26",
    "why": ["✓ ½ × 6 × 4 × 10", "Forgot the ½", "Added", "Halved twice"], "notes": ""}},
  {"short": "Volume", "title": "Finding the volume of a prism", "los": "Objective 2", "sectionAnim": "target",
   "concept": {"title": "Any prism, any target",
    "points": ["Step 1: find the area of the cross-section (rectangle, triangle, compound shape or circle).",
               "Step 2: multiply by the length. A cylinder: V = πr² × length.",
               "To hit a target volume, work backwards: length = volume ÷ area of cross-section."],
    "key": "Length = volume ÷ area of cross-section",
    "graph": CY(2, 5, s=0.6),
    "notes": "π × 2² = 12.57 cm²; × 5 = 62.8 cm³ (or 20π cm³)."},
   "pairs": [
    {"change": "cylinders.",
     "method": {"title": "Volume of a cylinder", "steps": [["Area of the circle: πr².", "π × 3² = 28.27… cm²"], ["Multiply by the length (height).", "28.27… × 10"], ["Round at the end.", "282.7 cm³ (or 90π cm³)"]]},
     "ido": {"q": "A cylinder has radius 3 cm and height 10 cm. Find its volume to 1 d.p.", "steps": ["π × 3² = 28.27…", "× 10", "282.7 cm³"], "graph": CY(3, 10, s=0.35)},
     "wedo": {"q": "A cylinder has radius 2 cm and height 7 cm. Find its volume to 1 d.p.", "steps": ["π × 2² = 12.57…", "× 7", "88.0 cm³"], "graph": CY(2, 7, s=0.45)}},
    {"change": "a target volume.",
     "method": {"title": "Hitting a target volume", "steps": [["Find the area of the cross-section.", "½ × 6 × 4 = 12 cm²"], ["Length = volume ÷ area.", "84 ÷ 12 = 7"], ["Check.", "12 × 7 = 84 ✓"]]},
     "ido": {"q": "A triangular prism has a triangle of base 6 cm and height 4 cm. How long must it be to have a volume of 84 cm³?", "steps": ["½ × 6 × 4 = 12 cm²", "84 ÷ 12 = 7", "7 cm"], "graph": TRI(6, 4, 7, s=0.5, slices=False, lab="l")},
     "wedo": {"q": "A prism has a cross-section of area 15 cm². How long must it be to have a volume of 120 cm³?", "steps": ["A = 15 cm²", "120 ÷ 15 = 8", "8 cm"]}},
    {"change": "a missing length in the cross-section.",
     "method": {"title": "Working back to the cross-section", "steps": [["Area of the cross-section = volume ÷ length.", "120 ÷ 10 = 12 cm²"], ["Use the area formula backwards.", "½ × 6 × h = 12"], ["Solve.", "h = 4 cm"]]},
     "ido": {"q": "A triangular prism is 10 cm long and has a volume of 120 cm³. Its triangle has a base of 6 cm. Find the triangle's height.", "steps": ["120 ÷ 10 = 12 cm²", "3h = 12", "h = 4 cm"]},
     "wedo": {"q": "A prism 5 cm long has a volume of 80 cm³. Its cross-section is a square. Find the side of the square.", "steps": ["80 ÷ 5 = 16 cm²", "Which square is 16?", "4 cm"]}}],
   "cloze": {"text": "To find the volume of any prism, multiply the {area} of the cross-section by the {length}. For a {cylinder}, the cross-section is a circle: V = πr² × length.",
             "extra": ["perimeter", "cone", "width"]},
   "mcqs": [
    {"q": "A cylinder has radius 5 cm and length 4 cm. What is its volume in terms of π?", "opts": ["100π cm³", "40π cm³", "20π cm³", "25π cm³"], "ans": "A",
     "why": ["✓ π × 5² × 4", "Used 2πr, the circumference", "Used r, not r²", "Forgot the length"], "notes": ""},
    {"q": "A prism has a cross-section of 8 cm² and a volume of 56 cm³. How long is it?", "opts": ["7 cm", "448 cm", "48 cm", "64 cm"], "ans": "A",
     "why": ["✓ 56 ÷ 8", "Multiplied", "Subtracted", "Added"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "A cylinder has a diameter of 10 cm and a length of 6 cm. Find its volume in terms of π.",
     "lines": ["π × 10² × 6", "= 600π cm³"], "wrong": 0,
     "why": "10 cm is the diameter. The radius is 5 cm: π × 5² × 6 = 150π cm³.",
     "fix": ["r = 10 ÷ 2 = 5 cm", "π × 5² × 6 = 150π cm³"],
     "graph": cylinder(1.5, 1.8, hl="6 cm"), "notes": "Halve the diameter first."}],
   "activity": {"title": "Finding the volume of a prism", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What is the area of the triangle?", "a": "20 cm²"},
       {"q": "Use the diagram. The volume is 140 cm³. How long is the prism?", "a": "7 cm"},
       {"q": "Use the diagram. What length would give a volume of 200 cm³?", "a": "10 cm"}],
     "yellow": [
       {"q": "A cylinder has radius 4 cm and height 5 cm. Find its volume to 1 d.p.", "a": "251.3 cm³"},
       {"q": "A prism has a cross-section of area 12 cm². How long must it be to have a volume of 90 cm³?", "a": "7.5 cm"},
       {"q": "A cylinder has a diameter of 6 cm and a length of 10 cm. Find its volume in terms of π.", "a": "90π cm³"}],
     "red": [
       {"q": "A triangular prism is 12 cm long with a volume of 180 cm³. Its triangle has a base of 5 cm. Find the triangle's height.", "a": "6 cm"},
       {"q": "A cylinder has a volume of 72π cm³ and a radius of 3 cm. Find its length.", "a": "8 cm"},
       {"q": "A prism 8 cm long has a volume of 200 cm³. Its cross-section is a square. Find the side of the square.", "a": "5 cm"}]},
    "graph": {"tier": "green", **TRI(8, 5, 7, s=0.45, slices=False, lab="l")}},
   "problem": {"title": "A water trough",
    "context": "A water trough is a prism 2 m long. Its cross-section is a triangle, 40 cm across the top and 30 cm deep.",
    "question": "(a) Find the area of the cross-section in cm². (b) Find the volume of the trough in cm³. (c) How long would the trough need to be to hold 240 litres? (1 litre = 1000 cm³)",
    "think": ["The triangle: ½ × base × height.", "Change 2 m to cm before you multiply.", "Length = volume ÷ area of cross-section."],
    "graph": TANKV,
    "answer": ["(a) ½ × 40 × 30 = 600 cm².", "(b) 600 × 200 = 120 000 cm³ (120 litres).", "(c) 240 000 ÷ 600 = 400 cm = 4 m."],
    "notes": "(c) can be reasoned: twice the volume needs twice the length."},
   "hinge": {"q": "A cylinder has radius 2 cm and length 10 cm. What is its volume in terms of π?", "opts": ["40π cm³", "20π cm³", "40 cm³", "4π cm³"], "ans": "A", "fs": "26",
    "why": ["✓ π × 2² × 10", "Used r, not r²", "Left out π", "Forgot the length"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the volume of the triangular prism.", "36 cm³",
        ["Area: ½ × 4 × 3 = 6 cm²", "× 6", "36 cm³"],
        tw("Use the diagram. Find the volume of the triangular prism.", "30 cm³", ["Area: ½ × 5 × 4 = 10 cm²", "× 3", "30 cm³"], TRI(5, 4, 3, s=0.6)), TRI(4, 3, 6, s=0.6)),
   item("LO1", "Explain why the volume of a prism is the area of its cross-section × its length.", "It is a stack of 1 cm slices, each the shape of the cross-section; there are 'length' slices.",
        ["Cut it into 1 cm slices", "Each slice: area × 1", "Length slices: area × length"],
        tw("Explain how the cuboid rule l × w × h fits the prism rule.", "The cross-section is a rectangle of area w × h; × the length l.", ["Cross-section: w × h", "× length l", "Same thing"])),
   item("LO2", "A prism has a cross-section of area 25 cm² and is 6 cm long. Find its volume.", "150 cm³",
        ["V = A × l", "25 × 6", "150 cm³"],
        tw("A prism has a cross-section of area 16 cm² and is 9 cm long. Find its volume.", "144 cm³", ["V = A × l", "16 × 9", "144 cm³"])),
   item("LO2", "A cylinder has radius 1 cm and length 10 cm. Find its volume in terms of π.", "10π cm³",
        ["π × 1² = π", "× 10", "10π cm³"],
        tw("A cylinder has radius 2 cm and length 3 cm. Find its volume in terms of π.", "12π cm³", ["π × 2² = 4π", "× 3", "12π cm³"])),
   item("LO1", "A prism is cut into 1 cm slices. Each slice has a volume of 9 cm³. There are 7 slices. Find its volume and the area of its cross-section.", "63 cm³; 9 cm²",
        ["9 × 7 = 63 cm³", "Each slice is 1 cm thick", "Area 9 cm²"],
        tw("A prism has 4 slices of 11 cm³. Find its volume and the area of its cross-section.", "44 cm³; 11 cm²", ["11 × 4", "44 cm³", "11 cm²"]))],
  "silver": [
   item("LO2", "Use the diagram. Find the volume of the prism.", "96 cm³",
        ["Cross-section: 5 × 2 + 2 × 3 = 16 cm²", "× 6", "96 cm³"],
        tw("Use the diagram. Find the volume of the prism.", "60 cm³", ["Cross-section: 6 × 1 + 2 × 3 = 12 cm²", "× 5", "60 cm³"], LP(6, 1, 2, 4, 5, s=0.6)), LP(5, 2, 2, 5, 6, s=0.6)),
   item("LO2", "A cylinder has a diameter of 8 cm and a length of 5 cm. Find its volume to 1 d.p.", "251.3 cm³",
        ["r = 4 cm", "π × 16 × 5", "251.3 cm³"],
        tw("A cylinder has a diameter of 6 cm and a length of 4 cm. Find its volume to 1 d.p.", "113.1 cm³", ["r = 3 cm", "π × 9 × 4", "113.1 cm³"])),
   item("LO2", "A prism has a cross-section of 15 cm². How long must it be to have a volume of 105 cm³?", "7 cm",
        ["Length = volume ÷ area", "105 ÷ 15", "7 cm"],
        tw("A prism has a cross-section of 12 cm². How long must it be to have a volume of 150 cm³?", "12.5 cm", ["150 ÷ 12", "= 12.5", "12.5 cm"])),
   item("LO1", "A triangular prism has a triangle of base 10 cm and height 6 cm, and is 4 cm long. Find its volume. If you stand it on its triangular end, does the volume change?", "120 cm³; no: it is the same solid.",
        ["½ × 10 × 6 = 30 cm²", "× 4 = 120 cm³", "Turning it doesn't change the space it takes up"],
        tw("A prism's length is doubled. What happens to its volume? Explain.", "It doubles: twice as many slices.", ["Same cross-section", "Twice as many slices", "Volume × 2"])),
   item("LO2", "A triangular prism is 10 cm long and has a volume of 150 cm³. Its triangle has a base of 6 cm. Find the triangle's height.", "5 cm",
        ["Area = 150 ÷ 10 = 15 cm²", "½ × 6 × h = 15", "h = 5 cm"],
        tw("A triangular prism is 8 cm long with a volume of 96 cm³. Its triangle has a base of 4 cm. Find the height.", "6 cm", ["96 ÷ 8 = 12", "2h = 12", "6 cm"]))],
  "gold": [
   item("LO2", "A cylinder has a volume of 100π cm³ and a length of 4 cm. Find its radius.", "5 cm",
        ["πr² × 4 = 100π", "r² = 25", "r = 5 cm"],
        tw("A cylinder has a volume of 63π cm³ and a length of 7 cm. Find its radius.", "3 cm", ["r² × 7 = 63", "r² = 9", "3 cm"])),
   item("LO1", "Which is bigger: a 6 cm cube, or a triangular prism whose triangle has base 6 cm and height 6 cm and which is 12 cm long?", "Neither: both are 216 cm³.",
        ["Cube: 6 × 6 × 6 = 216", "Prism: ½ × 6 × 6 × 12 = 216", "The same"],
        tw("Which is bigger: a cuboid 4 cm by 4 cm by 10 cm, or a triangular prism with a triangle of base 8 cm and height 4 cm, 10 cm long?", "Neither: both 160 cm³.", ["Cuboid: 160", "Prism: 16 × 10 = 160", "The same"])),
   item("LO2", "A prism's cross-section is a right-angled triangle with shorter sides 3 cm and 4 cm. How long must it be to hold 1 litre (1000 cm³)? Give your answer to 1 d.p.", "166.7 cm",
        ["Area: ½ × 3 × 4 = 6 cm²", "1000 ÷ 6", "166.7 cm"],
        tw("Shorter sides 5 cm and 8 cm: how long must it be to hold 1 litre?", "50 cm", ["Area 20 cm²", "1000 ÷ 20", "50 cm"])),
   item("LO2", "Which holds more: a cylinder of radius 5 cm and length 10 cm, or a cuboid 9 cm by 9 cm by 10 cm? By how much?", "The cuboid, by 24.6 cm³",
        ["Cylinder: π × 25 × 10 = 785.4 cm³", "Cuboid: 810 cm³", "Cuboid by 24.6 cm³"],
        tw("Which holds more: a cylinder of radius 3 cm and length 20 cm, or a cuboid 5 cm by 5 cm by 20 cm?", "The cylinder, by 65.5 cm³", ["Cylinder: 565.5", "Cuboid: 500", "Cylinder by 65.5 cm³"])),
   item("LO1", "A prism's cross-section is doubled in area and its length is halved. What happens to its volume? Explain.", "It stays the same: 2A × ½l = A × l.",
        ["New area 2A", "New length ½l", "2 × ½ = 1: no change"],
        tw("The cross-section is trebled and the length doubled. What happens to the volume?", "× 6", ["× 3", "× 2", "× 6"]))]},
 "exitWritten": True,
 "exitA": [{"q": "A prism has a cross-section of area 14 cm² and is 6 cm long. Find its volume.", "a": "84 cm³"},
           {"q": "A triangular prism: the triangle has base 4 cm and height 5 cm, and the prism is 9 cm long. Find its volume.", "a": "90 cm³"}],
 "exitB": [{"q": "Explain why the volume of a prism is the area of its cross-section × its length.", "a": "It is 'length' slices, each with the cross-section's area"},
           {"q": "A cylinder has radius 3 cm and length 4 cm. Find its volume in terms of π.", "a": "36π cm³"}],
 "plenary": {"q": "A prism and a cuboid have the same volume. Must they have the same cross-section? Give an example.",
   "follow": "Next lesson: volume and surface area.",
   "graph": T436,
   "notes": "No: a triangular prism 6 cm² × 5 cm = 30 cm³ and a cuboid 5 × 3 × 2 = 30 cm³. Next lesson: same volume, different surface area."},
}
save(Ld, "u14-l11")
