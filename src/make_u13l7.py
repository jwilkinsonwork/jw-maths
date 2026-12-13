# Builds u13-l7.json: Year 8 Unit 13 Lesson 7, Area and perimeter of compound shapes (1)
# L.O.1 area of compound shapes with semicircles, quarter circles and sectors: add pieces, subtract holes; combine sectors (four corners = one circle)
# L.O.2 arc length and the perimeter of sectors; area and perimeter of compound shapes with triangles; rearranging (the leaf)
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw4 import rsemi, corners
from draw6 import sector, ring_sector
from draw7 import sqcut, tri_semi, leaf
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
LANG = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
KW["compound shape"] = {"word": "Compound shape", "meaning": "A shape made by joining simpler shapes, such as rectangles, triangles and sectors.", "eg": "a rectangle with a semicircle on one end", "match": "Made from simpler shapes.",
  "tr": dict(zip(LANG, ["شكل مركب", "যৌগিক আকার", "组合图形", "Figure composée", "Figura złożona", "Figura composta", "Figură compusă", "Figura compuesta", "Bileşik şekil", "Складена фігура", "مرکب شکل"]))}
KW["arc length"] = {"word": "Arc length", "meaning": "The length of an arc: the same fraction of the circumference as the sector is of the circle.", "eg": "a 90° arc of radius 4 cm: ¼ × 8π = 2π cm", "match": "θ/360 × πd.",
  "tr": dict(zip(LANG, ["طول القوس", "চাপের দৈর্ঘ্য", "弧长", "Longueur d'arc", "Długość łuku", "Comprimento do arco", "Lungimea arcului", "Longitud de arco", "Yay uzunluğu", "Довжина дуги", "قوس کی لمبائی"]))}
KW["perimeter"] = {"word": "Perimeter", "meaning": "The distance all the way around the edge of a shape.", "eg": "a sector: arc + two radii", "match": "The distance around the edge.",
  "tr": dict(zip(LANG, ["المحيط", "পরিসীমা", "周长", "Périmètre", "Obwód", "Perímetro", "Perimetru", "Perímetro", "Çevre", "Периметр", "احاطہ"]))}
KW["area"] = {"word": "Area", "meaning": "The amount of flat space inside a shape, measured in square units such as cm².", "eg": "a sector: θ/360 × πr²", "match": "The space inside a shape.",
  "tr": dict(zip(LANG, ["المساحة", "ক্ষেত্রফল", "面积", "Aire", "Pole", "Área", "Arie", "Área", "Alan", "Площа", "رقبہ"]))}
KW["hypotenuse"] = {"word": "Hypotenuse", "meaning": "The longest side of a right-angled triangle, opposite the right angle.", "eg": "a 6, 8, 10 triangle: the hypotenuse is 10 cm", "match": "The longest side, opposite the right angle.",
  "tr": dict(zip(LANG, ["الوتر", "অতিভুজ", "斜边", "Hypoténuse", "Przeciwprostokątna", "Hipotenusa", "Ipotenuză", "Hipotenusa", "Hipotenüs", "Гіпотенуза", "وتر"]))}

ACT1 = rsemi(14, 10)
ACT2 = sector(10, 72, start=20)

Ld = {
 "id": "U13-L7", "unit": "Year 8 · Circles", "title": "Area and perimeter of compound shapes (1)",
 "objectives": [
  {"n": "1", "short": "Area", "head": "Area of compound shapes",
   "text": "I can find the area of compound shapes made from rectangles, triangles, semicircles and quarter circles, adding pieces or subtracting holes.",
   "pos": "Be able to work out the area of compound shapes; experience manipulating compound shapes to support problem solving; experience visualising combining sectors to form efficient methods of problem solving", "cycle": "Part 1"},
  {"n": "2", "short": "Perimeter", "head": "Perimeter of sectors and compound shapes",
   "text": "I can find arc lengths and the perimeter of sectors, and the area and perimeter of compound shapes with triangles and sectors.",
   "pos": "Be able to work out the area and perimeter of compound shapes; be able to use and apply understanding of triangles and quadrilaterals to problems involving sectors of circles", "cycle": "Part 2"}],
 "timing": TIMING("area of compound shapes", "perimeter of sectors and compound shapes"), "pace": PACE,
 "resources": "Calculators with a π button. Scissors and paper squares if you want students to cut out the corners and rebuild the circle. Exit ticket B slips.",
 "prereq": [
  {"title": "Area of a sector", "remind": "θ/360 × πr².", "eg": "a quarter circle of radius 4: 4π cm²"},
  {"title": "Circumference", "remind": "C = π × d = 2 × π × r.", "eg": "r = 5 cm: 10π cm"},
  {"title": "Area of a triangle", "remind": "½ × base × height.", "eg": "base 6, height 8: 24 cm²"}],
 "explore": {"title": "cutting corners and measuring arcs",
  "intro": "A guided investigation, then free play. First drag the four corners cut from a rectangle together to see what they make. Then open up a sector and watch how its perimeter is built from an arc and two radii.",
  "prompts": ["What shape do the four corner pieces make?", "Why is that useful for finding the area that's left?", "How is a sector's perimeter made up?", "How do you find the length of an arc?"]},
 "keywords": [KW["compound shape"], KW["area"], KW["perimeter"], KW["arc length"], KW["hypotenuse"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L6 Area of sectors", "q": "A sector has angle 90° and radius 6 cm. Find its area to 1 d.p.", "a": "28.3 cm²"},
  {"tag": "LAST WEEK · U13 L3 Circumference", "q": "A circle has radius 5 cm. Find its circumference to 1 d.p.", "a": "31.4 cm"},
  {"tag": "LAST MONTH · U11 L11 Interior and exterior angles", "q": "A regular polygon has interior angles of 150°. How many sides does it have?", "a": "12"},
  {"tag": "LAST YEAR · Y7 U15 L3 Multiplying fractions I", "q": "Work out 2/3 × 3/5. Give your answer in its simplest form.", "a": "2/5"}],
 "cycles": [
  {"short": "Area", "title": "Area of compound shapes", "los": "Objective 1", "sectionAnim": "corners",
   "concept": {"title": "Add the pieces, subtract the holes",
    "points": ["Split a compound shape into shapes you know: rectangles, triangles, semicircles, quarter circles.",
               "Pieces stuck on: add their areas. Pieces cut out: subtract them.",
               "Look for pieces that fit together: four quarter circles cut from the corners make one whole circle, so you only need πr² once."],
    "key": "Area = pieces added − pieces cut out",
    "graph": corners(20, 14, 5),
    "notes": "The four corners (radius 5 cm) together make one circle: π × 5² = 25π."},
   "pairs": [
    {"change": "a semicircle added.",
     "method": {"title": "Area with a semicircle added", "steps": [["Area of the rectangle.", "10 × 6 = 60"], ["Area of the semicircle: the radius is 3.", "½ × π × 3² = 4.5π = 14.13…"], ["Add, then round.", "60 + 14.13… = 74.1 cm²"]]},
     "ido": {"q": "A rectangle 10 cm by 6 cm has a semicircle on one 6 cm end. Find its area to 1 d.p.", "steps": ["10 × 6 = 60", "½ × π × 3² = 4.5π = 14.13…", "60 + 14.13… = 74.1 cm²"], "graph": rsemi(10, 6)},
     "wedo": {"q": "A rectangle 12 cm by 8 cm has a semicircle on one 8 cm end. Find its area to 1 d.p.", "steps": ["12 × 8 = 96", "½ × π × 4² = 8π = 25.13…", "96 + 25.13… = 121.1 cm²"], "graph": rsemi(12, 8)}},
    {"change": "a quarter circle cut out.",
     "method": {"title": "Area with a quarter circle cut out", "steps": [["Area of the square.", "10 × 10 = 100"], ["Area of the quarter circle.", "¼ × π × 10² = 25π = 78.53…"], ["Subtract, then round.", "100 − 78.53… = 21.5 cm²"]]},
     "ido": {"q": "A quarter circle of radius 10 cm is cut from a corner of a 10 cm square. Find the area left, to 1 d.p.", "steps": ["10 × 10 = 100", "¼ × π × 10² = 25π = 78.53…", "100 − 78.53… = 21.5 cm²"], "graph": sqcut(10)},
     "wedo": {"q": "A quarter circle of radius 8 cm is cut from a corner of an 8 cm square. Find the area left, to 1 d.p.", "steps": ["8 × 8 = 64", "¼ × π × 8² = 16π = 50.26…", "64 − 50.26… = 13.7 cm²"], "graph": sqcut(8)}},
    {"change": "four corners make a circle.",
     "method": {"title": "Four corners at once", "steps": [["Area of the rectangle.", "20 × 14 = 280"], ["The four quarter circles make one whole circle.", "π × 5² = 78.53…"], ["Subtract, then round.", "280 − 78.53… = 201.5 cm²"]]},
     "ido": {"q": "Quarter circles of radius 5 cm are cut from each corner of a 20 cm by 14 cm rectangle. Find the area left, to 1 d.p.", "steps": ["20 × 14 = 280", "π × 5² = 78.53…", "280 − 78.53… = 201.5 cm²"], "graph": corners(20, 14, 5)},
     "wedo": {"q": "Quarter circles of radius 3 cm are cut from each corner of a 16 cm by 10 cm rectangle. Find the area left, to 1 d.p.", "steps": ["16 × 10 = 160", "π × 3² = 28.27…", "160 − 28.27… = 131.7 cm²"], "graph": corners(16, 10, 3)}}],
   "cloze": {"text": "Split the shape into pieces you {know}. Pieces stuck on are {added}; pieces cut out are {subtracted}. Four quarter circles of the same radius make one whole {circle}.",
             "extra": ["multiplied", "semicircle", "ignored"]},
   "mcqs": [
    {"q": "A 10 cm square has a semicircle on one side. Its area is…", "opts": ["100 + 12.5π cm²", "100 + 25π cm²", "100 + 5π cm²", "100 + 50π cm²"], "ans": "A",
     "why": ["✓ ½ × π × 5²", "That's a whole circle of radius 5", "That's the arc: half of 10π", "Used 10 as the radius"], "notes": "Radius 5, not 10."},
    {"q": "Quarter circles of radius 2 cm are cut from all four corners of a rectangle. The total area cut out is…", "opts": ["4π cm²", "16π cm²", "π cm²", "8π cm²"], "ans": "A",
     "why": ["✓ Four quarters make one circle: π × 2²", "Four whole circles", "Only one quarter circle", "4 × 2π: doubled instead of squaring"], "notes": ""}],
   "miscons": [
    {"who": "Tom", "task": "A rectangle 10 cm by 6 cm has a semicircle on one 6 cm end. Find its area to 1 d.p.",
     "lines": ["rectangle: 10 × 6 = 60", "semicircle: ½ × π × 6² = 56.5", "total: 116.5 cm²"], "wrong": 1,
     "why": "6 cm is the semicircle's diameter. Its radius is 3 cm, so its area is ½ × π × 3² = 14.1 cm². Total 74.1 cm².",
     "fix": ["rectangle: 10 × 6 = 60", "semicircle: ½ × π × 3² = 14.1", "total: 74.1 cm²"],
     "graph": rsemi(10, 6), "notes": "Check: the semicircle looks much smaller than the rectangle, so 56.5 can't be right."}],
   "activity": {"title": "Area of compound shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the area of the rectangle.", "a": "140 cm²"},
       {"q": "Use the diagram. Find the area of the semicircle to 1 d.p.", "a": "39.3 cm²"},
       {"q": "Use the diagram. Find the total area to 1 d.p.", "a": "179.3 cm²"}],
     "yellow": [
       {"q": "A quarter circle of radius 12 cm is cut from a corner of a 12 cm square. Find the area left, to 1 d.p.", "a": "30.9 cm²"},
       {"q": "A rectangle 20 cm by 10 cm has a semicircle on each 10 cm end. Find its area to 1 d.p.", "a": "278.5 cm²"},
       {"q": "A semicircle of diameter 8 cm is cut from the side of a 10 cm by 8 cm rectangle. Find the area left, to 1 d.p.", "a": "54.9 cm²"}],
     "red": [
       {"q": "Quarter circles of radius 4 cm are cut from each corner of a 15 cm by 12 cm rectangle. Find the area left, to 1 d.p.", "a": "129.7 cm²"},
       {"q": "A right-angled triangle has sides 9 cm, 12 cm and 15 cm. A semicircle sits on its 15 cm side. Find the total area to 1 d.p.", "a": "142.4 cm²"},
       {"q": "A square of side 10 cm has a semicircle on every side, pointing outwards. Find its total area to 1 d.p.", "a": "257.1 cm²"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Quarter circles of radius 3 cm are cut from each corner of a 10 cm square. The area left is…", "opts": ["100 − 9π cm²", "100 − 36π cm²", "100 − 3π cm²", "100 − 12π cm²"], "ans": "A", "fs": "26",
    "why": ["✓ Four quarters make one circle: π × 3² = 9π", "Four whole circles", "Forgot to square the radius", "Used 4 × 3π"], "notes": "Four corners = one circle."}},
  {"short": "Perimeter", "title": "Perimeter of sectors and compound shapes", "los": "Objective 2", "sectionAnim": "arcs7",
   "concept": {"title": "Arc length: a fraction of the circumference",
    "points": ["An arc is the same fraction of the circumference as the sector is of the circle: arc length = θ/360 × 2πr.",
               "A sector's perimeter is the arc plus two radii.",
               "For a compound shape, find the area and the perimeter separately. Area uses r² and is in cm²; perimeter uses lengths and is in cm. Leave inside edges out of the perimeter."],
    "key": "Sector perimeter = θ/360 × 2πr + 2r",
    "graph": sector(9, 60),
    "notes": "Trace the perimeter: radius, arc, radius."},
   "pairs": [
    {"change": "a sector's perimeter.",
     "method": {"title": "Perimeter of a sector", "steps": [["The arc: the fraction of the circumference.", "60/360 × 2 × π × 9 = 3π = 9.42…"], ["Add the two radii.", "9.42… + 9 + 9"], ["Round.", "27.4 cm"]]},
     "ido": {"q": "A 60° sector has radius 9 cm. Find its perimeter to 1 d.p.", "steps": ["60/360 × 2 × π × 9 = 3π = 9.42…", "9.42… + 9 + 9", "27.4 cm"], "graph": sector(9, 60)},
     "wedo": {"q": "A 120° sector has radius 6 cm. Find its perimeter to 1 d.p.", "steps": ["120/360 × 2 × π × 6 = 4π = 12.56…", "12.56… + 6 + 6", "24.6 cm"], "graph": sector(6, 120)}},
    {"change": "area and perimeter together.",
     "method": {"title": "A triangle with a semicircle", "steps": [["Area: the triangle plus the semicircle (radius 5).", "½ × 6 × 8 + ½ × π × 5² = 24 + 12.5π = 63.3 cm²"], ["Perimeter: the two short sides (the 10 cm side is inside).", "6 + 8 = 14"], ["Add the curve: half of π × 10.", "14 + 5π = 29.7 cm"]]},
     "ido": {"q": "A semicircle sits on the longest side of a right-angled triangle with sides 6 cm, 8 cm and 10 cm. Find the area and the perimeter of the shape, to 1 d.p.", "steps": ["24 + 12.5π = 63.3 cm²", "6 + 8 = 14", "14 + 5π = 29.7 cm"], "graph": tri_semi(6, 8, 10)},
     "wedo": {"q": "A semicircle sits on the longest side of a right-angled triangle with sides 5 cm, 12 cm and 13 cm. Find the area and the perimeter of the shape, to 1 d.p.", "steps": ["30 + 21.125π = 96.4 cm²", "5 + 12 = 17", "17 + 6.5π = 37.4 cm"], "graph": tri_semi(5, 12, 13)}},
    {"change": "a leaf: rearranging.",
     "method": {"title": "The leaf", "steps": [["The two quarter circles overlap in the leaf.", "2 × ¼ × π × 10² = 50π"], ["That counts the leaf twice and the rest of the square once: take the square away.", "50π − 100 = 57.1 cm²"], ["The perimeter is two quarter arcs.", "2 × ¼ × 2 × π × 10 = 10π = 31.4 cm"]]},
     "ido": {"q": "Two quarter circles of radius 10 cm are drawn from opposite corners of a 10 cm square. Find the area and the perimeter of the leaf where they overlap, to 1 d.p.", "steps": ["2 × ¼ × π × 10² = 50π", "50π − 100 = 57.1 cm²", "10π = 31.4 cm"], "graph": leaf(10)},
     "wedo": {"q": "Two quarter circles of radius 6 cm are drawn from opposite corners of a 6 cm square. Find the area and the perimeter of the leaf where they overlap, to 1 d.p.", "steps": ["2 × ¼ × π × 6² = 18π", "18π − 36 = 20.5 cm²", "6π = 18.8 cm"], "graph": leaf(6)}}],
   "cloze": {"text": "An arc is the same {fraction} of the circumference as the sector is of the circle. A sector's perimeter is the arc plus two {radii}. Area is measured in cm², but perimeter is a {length}, measured in {cm}.",
             "extra": ["diameters", "circle", "cm²"]},
   "mcqs": [
    {"q": "A 90° sector has radius 4 cm. Its arc length is…", "opts": ["2π cm", "4π cm", "8π cm", "π cm"], "ans": "A",
     "why": ["✓ ¼ × 2 × π × 4", "Half the circumference", "The whole circumference", "¼ × π × 4: used the radius as the diameter"], "notes": ""},
    {"q": "The perimeter of a 90° sector of radius 4 cm is…", "opts": ["2π + 8 cm", "2π cm", "2π + 4 cm", "4π + 8 cm"], "ans": "A",
     "why": ["✓ Arc + two radii", "Forgot the two radii", "Only one radius", "Used half the circumference"], "notes": "Arc + two radii."}],
   "miscons": [
    {"who": "Mia", "task": "A 60° sector has radius 9 cm. Find its perimeter to 1 d.p.",
     "lines": ["60/360 × π × 9² = 13.5π", "13.5π + 18 = 60.4 cm"], "wrong": 0,
     "why": "π × r² gives an area, not a length. The arc is 60/360 × 2 × π × 9 = 3π = 9.42 cm, so the perimeter is 9.42 + 18 = 27.4 cm.",
     "fix": ["60/360 × 2 × π × 9 = 3π", "3π + 18 = 27.4 cm"],
     "graph": sector(9, 60), "notes": "Perimeter uses the circumference (2πr), not the area (πr²)."}],
   "activity": {"title": "Perimeter of sectors and compound shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the arc length to 1 d.p.", "a": "12.6 cm"},
       {"q": "Use the diagram. Find the perimeter of the sector to 1 d.p.", "a": "32.6 cm"},
       {"q": "Use the diagram. Find the area of the sector to 1 d.p.", "a": "62.8 cm²"}],
     "yellow": [
       {"q": "A 120° sector has radius 3 cm. Find its perimeter to 1 d.p.", "a": "12.3 cm"},
       {"q": "A semicircle has radius 7 cm. Find its perimeter to 1 d.p.", "a": "36.0 cm"},
       {"q": "A 45° sector has radius 8 cm. Write its arc length in terms of π: __π cm.", "a": "2π cm"}],
     "red": [
       {"q": "A right-angled triangle has sides 9 cm, 12 cm and 15 cm, with a semicircle on its 15 cm side. Find the perimeter of the shape to 1 d.p.", "a": "44.6 cm"},
       {"q": "Two quarter circles of radius 8 cm are drawn from opposite corners of an 8 cm square. Find the area of the leaf where they overlap, to 1 d.p.", "a": "36.5 cm²"},
       {"q": "A sector of radius 6 cm has perimeter 12 + 2π cm. Find its angle.", "a": "60°"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The fan window",
    "context": "A fan-shaped window is a 120° sector of radius 60 cm. The glass is the whole sector, and a metal frame goes all the way round its edge.",
    "question": "(a) Find the area of the glass to 1 d.p. (b) Find the length of the frame to 1 d.p. (c) The frame costs £5 per metre. Find the cost of the frame, to the nearest penny.",
    "think": ["Area: 120/360 of π × 60².", "Perimeter: the arc plus two radii.", "Change cm to metres first: 100 cm = 1 m."],
    "graph": sector(60, 120),
    "answer": ["(a) ⅓ × π × 60² = 1200π = 3769.9 cm².", "(b) ⅓ × 2 × π × 60 + 60 + 60 = 40π + 120 = 245.7 cm.", "(c) 245.66… cm = 2.4566… m, × £5 = £12.28."],
    "notes": "Part (c): using 245.7 gives £12.29; both are fine if the working is shown."},
   "hinge": {"q": "A semicircle has diameter 10 cm. Its perimeter is…", "opts": ["5π + 10 cm", "10π + 10 cm", "5π cm", "12.5π cm"], "ans": "A", "fs": "26",
    "why": ["✓ Half of 10π, plus the diameter", "Used the whole circumference", "Forgot the straight edge", "That's the area"], "notes": "Curve + straight edge."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the area to 1 d.p.", "38.3 cm²",
        ["Rectangle: 8 × 4 = 32", "Semicircle: ½ × π × 2² = 2π = 6.28…", "38.3 cm²"],
        tw("Use the diagram. Find the area to 1 d.p.", "46.3 cm²", ["Rectangle: 10 × 4 = 40", "Semicircle: 2π = 6.28…", "46.3 cm²"], rsemi(10, 4)),
        rsemi(8, 4)),
   item("LO1", "A quarter circle of radius 6 cm is cut from a corner of a 6 cm square. Find the area left, to 1 d.p.", "7.7 cm²",
        ["Square: 36", "Quarter circle: ¼ × π × 6² = 9π = 28.27…", "7.7 cm²"],
        tw("A quarter circle of radius 4 cm is cut from a corner of a 4 cm square. Find the area left, to 1 d.p.", "3.4 cm²", ["Square: 16", "Quarter circle: 4π = 12.56…", "3.4 cm²"])),
   item("LO2", "A 90° sector has radius 10 cm. Find its perimeter to 1 d.p.", "35.7 cm",
        ["Arc: ¼ × 2 × π × 10 = 5π", "Add two radii: 5π + 20", "35.7 cm"],
        tw("A 90° sector has radius 6 cm. Find its perimeter to 1 d.p.", "21.4 cm", ["Arc: 3π", "3π + 12", "21.4 cm"])),
   item("LO2", "A 60° sector has radius 12 cm. Find its arc length, in terms of π and to 1 d.p.", "4π cm; 12.6 cm",
        ["60/360 = 1/6", "1/6 × 2 × π × 12 = 4π", "12.6 cm"],
        tw("A 120° sector has radius 9 cm. Find its arc length, in terms of π and to 1 d.p.", "6π cm; 18.8 cm", ["120/360 = 1/3", "1/3 × 2 × π × 9 = 6π", "18.8 cm"])),
   item("LO1", "Explain why the four quarter circles cut from the corners of a rectangle have the same area as one circle.", "Each is ¼ of a circle with the same radius, and 4 × ¼ = 1 whole circle.",
        ["Each corner is a quarter circle", "All four have the same radius", "4 quarters = 1 circle: πr²"],
        tw("Two semicircles with the same radius are cut from a shape. Explain why the area removed is πr².", "Two halves of the same circle make one whole circle: πr².", ["Each is ½ of a circle", "Same radius", "½ + ½ = 1 circle"]))],
  "silver": [
   item("LO1", "Use the diagram: quarter circles of radius 2 cm are cut from each corner of a 16 cm by 12 cm rectangle. Find the area left, to 1 d.p.", "179.4 cm²",
        ["Rectangle: 192", "Four corners = one circle: π × 2² = 12.56…", "179.4 cm²"],
        tw("Use the diagram: quarter circles of radius 3 cm are cut from each corner of an 18 cm by 10 cm rectangle. Find the area left, to 1 d.p.", "151.7 cm²", ["Rectangle: 180", "One circle: 9π = 28.27…", "151.7 cm²"], corners(18, 10, 3)),
        corners(16, 12, 2)),
   item("LO1", "A rectangle 12 cm by 8 cm has a semicircle on each 8 cm end. Find its area to 1 d.p.", "146.3 cm²",
        ["Rectangle: 96", "Two semicircles = one circle: π × 4² = 16π", "146.3 cm²"],
        tw("A rectangle 15 cm by 6 cm has a semicircle on each 6 cm end. Find its area to 1 d.p.", "118.3 cm²", ["Rectangle: 90", "One circle: 9π", "118.3 cm²"])),
   item("LO2", "A 150° sector has radius 6 cm. Find its area and its perimeter, to 1 d.p.", "47.1 cm²; 27.7 cm",
        ["Area: 150/360 × π × 6² = 15π = 47.1 cm²", "Arc: 150/360 × 2 × π × 6 = 5π", "Perimeter: 5π + 12 = 27.7 cm"],
        tw("A 240° sector has radius 3 cm. Find its area and its perimeter, to 1 d.p.", "18.8 cm²; 18.6 cm", ["Area: 6π = 18.8 cm²", "Arc: 4π", "Perimeter: 4π + 6 = 18.6 cm"])),
   item("LO2", "Use the diagram. Find the perimeter of the shape to 1 d.p.", "49.7 cm",
        ["The 17 cm side is inside", "Curve: ½ × π × 17 = 26.70…", "8 + 15 + 26.70… = 49.7 cm"],
        tw("Use the diagram. Find the perimeter of the shape to 1 d.p.", "70.3 cm", ["The 25 cm side is inside", "Curve: ½ × π × 25 = 39.26…", "7 + 24 + 39.26… = 70.3 cm"], tri_semi(7, 24, 25)),
        tri_semi(8, 15, 17)),
   item("LO2", "A sector of radius 10 cm has arc length 5π cm. Find its angle.", "90°",
        ["Circumference: 20π", "5π ÷ 20π = 1/4", "1/4 × 360 = 90°"],
        tw("A sector of radius 9 cm has arc length 3π cm. Find its angle.", "60°", ["Circumference: 18π", "3π ÷ 18π = 1/6", "60°"]))],
  "gold": [
   item("LO2", "Use the diagram: quarter circles of radius 12 cm drawn from opposite corners of a 12 cm square. Find the area and the perimeter of the leaf, to 1 d.p.", "82.2 cm²; 37.7 cm",
        ["Two quarter circles: 2 × 36π = 72π", "Area: 72π − 144 = 82.2 cm²", "Perimeter: two quarter arcs = 12π = 37.7 cm"],
        tw("Use the diagram: quarter circles of radius 4 cm drawn from opposite corners of a 4 cm square. Find the area and the perimeter of the leaf, to 1 d.p.", "9.1 cm²; 12.6 cm",
           ["Two quarter circles: 8π", "Area: 8π − 16 = 9.1 cm²", "Perimeter: 4π = 12.6 cm"], leaf(4)),
        leaf(12)),
   item("LO1", "Show that a square of side 2r with quarter circles of radius r cut from all four corners has area (4 − π)r².", "Square: (2r)² = 4r². Four quarters = one circle: πr². 4r² − πr² = (4 − π)r².",
        ["Square: (2r)² = 4r²", "Four corners make one circle: πr²", "4r² − πr² = (4 − π)r²"],
        tw("Explain why a square of side 2r with a circle of radius r cut from its middle has the same area as one with quarter circles of radius r cut from its corners.", "Both remove exactly one circle of radius r from the same square: 4r² − πr² each time.",
           ["Same square: 4r²", "Middle: one circle πr²", "Corners: four quarters = one circle πr²"])),
   item("LO2", "A sector of radius 6 cm has perimeter 30 cm. Find its angle to the nearest degree.", "172°",
        ["Arc = 30 − 12 = 18 cm", "Circumference = 12π = 37.69…", "18 ÷ 37.69… × 360 = 171.8…: 172°"],
        tw("A sector of radius 10 cm has perimeter 40 cm. Find its angle to the nearest degree.", "115°", ["Arc = 20 cm", "Circumference = 20π", "20 ÷ 20π × 360 = 114.5…: 115°"])),
   item("LO1", "A semicircle of diameter 10 cm is cut out of one side of a 10 cm square and stuck on the opposite side. Explain what happens to the area and to the perimeter.", "The area stays 100 cm². The perimeter becomes two straight sides and two curves: 20 + 10π = 51.4 cm (it was 40 cm).",
        ["Area: the same piece moved, so still 100 cm²", "Perimeter: 10 + 10 + two curves of 5π", "20 + 10π = 51.4 cm, up from 40 cm"],
        tw("A semicircle of diameter 6 cm is cut out of one side of a 6 cm square and stuck on the opposite side. Find the new area and perimeter.", "36 cm²; 30.8 cm", ["Area unchanged: 36 cm²", "Perimeter: 6 + 6 + 2 × 3π", "12 + 6π = 30.8 cm"])),
   item("LO2", "Use the diagram: a 90° sector of radius 8 cm with a 90° sector of radius 4 cm removed. Find the perimeter of the shaded shape to 1 d.p.", "26.8 cm",
        ["Big arc: ¼ × 2 × π × 8 = 4π", "Small arc: ¼ × 2 × π × 4 = 2π", "4π + 2π + 4 + 4 = 26.8 cm"],
        tw("Use the diagram: a 90° sector of radius 10 cm with a 90° sector of radius 6 cm removed. Find the perimeter of the shaded shape to 1 d.p.", "33.1 cm",
           ["Big arc: 5π", "Small arc: 3π", "8π + 4 + 4 = 33.1 cm"], ring_sector(10, 6, 90)),
        ring_sector(8, 4, 90))]},
 "exitWritten": True,
 "exitA": [{"q": "A rectangle 8 cm by 6 cm has a semicircle on one 6 cm end. Find its area to 1 d.p.", "a": "62.1 cm²"},
           {"q": "A 90° sector has radius 8 cm. Find its perimeter to 1 d.p.", "a": "28.6 cm"}],
 "exitB": [{"q": "Quarter circles of radius 1 cm are cut from each corner of a 5 cm square. Find the area left, to 1 d.p.", "a": "21.9 cm²"},
           {"q": "A 60° sector has radius 3 cm. Find its arc length in terms of π.", "a": "π cm"}],
 "plenary": {"q": "When do you add areas in a compound shape, and when do you subtract them?",
   "follow": "Next lesson: area and perimeter of compound shapes (2): running tracks.",
   "graph": corners(20, 14, 5),
   "notes": "Stuck on: add. Cut out: subtract. And look for pieces that combine into a whole circle."},
}
save(Ld, "u13-l7")
