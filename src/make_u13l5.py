# Builds u13-l5.json: Year 8 Unit 13 Lesson 5, Area of circles
# L.O.1 π as area ÷ r² (estimates by counting squares, slices rearranged); A = πr² in terms of π and rounded; from the diameter; working backwards
# L.O.2 area problems with nested circles: rings, a circle in a square, circles inside circles
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw5 import circle_r, rsq, slices, ring, sq_circle, twoin, rect_two, target
from draw3 import semi, quarter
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
KW["area"] = {"word": "Area", "meaning": "The amount of flat space inside a shape, measured in square units such as cm².", "eg": "a 3 cm by 4 cm rectangle: 12 cm²", "match": "The space inside a shape.",
  "tr": dict(zip(LANG, ["المساحة", "ক্ষেত্রফল", "面积", "Aire", "Pole", "Área", "Arie", "Área", "Alan", "Площа", "رقبہ"]))}
KW["pi"] = {"word": "Pi (π)", "meaning": "3.14159…: circumference ÷ diameter, and also area ÷ radius², for every circle.", "eg": "A = π × r²", "match": "Area ÷ radius squared.",
  "tr": dict(zip(LANG, ["باي (π)", "পাই (π)", "圆周率 (π)", "Pi (π)", "Liczba pi (π)", "Pi (π)", "Pi (π)", "Pi (π)", "Pi sayısı (π)", "Число пі (π)", "پائی (π)"]))}
KW["radius squared"] = {"word": "Radius squared", "meaning": "The radius times itself, r × r: the area of a square drawn on the radius.", "eg": "r = 5 cm: r² = 25 cm²", "match": "r × r.",
  "tr": dict(zip(LANG, ["مربع نصف القطر", "ব্যাসার্ধের বর্গ", "半径的平方", "Rayon au carré", "Kwadrat promienia", "Raio ao quadrado", "Raza la pătrat", "Radio al cuadrado", "Yarıçapın karesi", "Квадрат радіуса", "رداس کا مربع"]))}
KW["concentric"] = {"word": "Concentric", "meaning": "Circles that share the same centre, one inside the other.", "eg": "the rings on a target", "match": "Same centre.",
  "tr": dict(zip(LANG, ["متحدة المركز", "এককেন্দ্রিক", "同心", "Concentriques", "Współśrodkowe", "Concêntricos", "Concentrice", "Concéntricos", "Eş merkezli", "Концентричні", "ہم مرکز"]))}
KW["ring"] = {"word": "Ring (annulus)", "meaning": "The shape between two concentric circles: the big circle with the small one taken away.", "eg": "area = πR² − πr²", "match": "Between two circles with the same centre.",
  "tr": dict(zip(LANG, ["حلقة", "বলয়", "圆环", "Couronne", "Pierścień", "Coroa circular", "Coroană circulară", "Corona circular", "Halka", "Кільце", "حلقہ"]))}

pi = math.pi
ACT1 = circle_r(r=9)
ACT2 = ring(6, 4)

Ld = {
 "id": "U13-L5", "unit": "Year 8 · Circles", "title": "Area of circles",
 "objectives": [
  {"n": "1", "short": "Area", "head": "Area of a circle",
   "text": "I can explain why a circle's area is π × r², and use A = πr² to find an area, giving my answer in terms of π or rounded.",
   "pos": "Understand Pi as the ratio between circle area and square of the radius; be able to work out the area of a circle; be able to communicate the connection between the square of a circle's radius and its area; experience visualising Pi through dynamic representations of area", "cycle": "Part 1"},
  {"n": "2", "short": "Nested", "head": "Nested circles",
   "text": "I can solve area problems with nested circles: rings, circles inside squares and circles inside circles.",
   "pos": "Be able to solve area problems involving nested circles", "cycle": "Part 2"}],
 "timing": TIMING("area of a circle", "nested circles"), "pace": PACE,
 "resources": "Calculators with a π button and a square root button. Squared paper and compasses if you want students to count squares. Exit ticket B slips.",
 "prereq": [
  {"title": "Squaring", "remind": "To square a number, multiply it by itself.", "eg": "6² = 6 × 6 = 36"},
  {"title": "Radius and diameter", "remind": "The radius is half the diameter.", "eg": "d = 10 cm, r = 5 cm"},
  {"title": "Area", "remind": "Area is the space inside a shape, in square units.", "eg": "a 4 cm square: 16 cm²"}],
 "explore": {"title": "where A = πr² comes from",
  "intro": "A guided investigation, then free play. First estimate circles' areas by counting squares, and compare each with r². Then slice a circle up and rearrange the slices. Finally build a ring from two circles with the same centre.",
  "prompts": ["How many radius squares (r²) fit in a circle's area?", "When you rearrange the slices, what shape do they make? How tall and how wide is it?", "Why does A = πr² work?", "How do you find the area of a ring?"]},
 "keywords": [KW["area"], KW["radius squared"], KW["pi"], KW["concentric"], KW["ring"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L4 Perimeter of compound shapes", "q": "A rectangle 8 cm by 6 cm has a semicircle on one 6 cm end. Find the perimeter to 1 d.p.", "a": "31.4 cm"},
  {"tag": "LAST WEEK · U13 L1 Anatomy of a circle", "q": "A circle has diameter 18 cm. What is its radius?", "a": "9 cm"},
  {"tag": "LAST MONTH · U11 L9 Exterior angles", "q": "Four exterior angles of a pentagon are 70°, 80°, 60° and 90°. Find the fifth exterior angle.", "a": "60°"},
  {"tag": "LAST YEAR · Y7 U15 L1 Modelling multiplication I", "q": "Work out 1/5 of 35.", "a": "7"}],
 "cycles": [
  {"short": "Area", "title": "Area of a circle", "los": "Objective 1", "sectionAnim": "slice",
   "concept": {"title": "Just over 3 radius squares",
    "points": ["Draw a square on the radius: its area is r × r = r². A circle's area is always just over 3 of these squares.",
               "Area ÷ r² is the same for every circle: it's π again. So A = π × r².",
               "Why? Cut a circle into thin slices and rearrange them: it's nearly a rectangle r tall and half a circumference (πr) wide. Area = πr × r = πr²."],
    "key": "A = πr²",
    "graph": rsq(),
    "notes": "The blue square is r². The circle holds about 3.14 of them. Square the radius BEFORE multiplying by π."},
   "pairs": [
    {"change": "from the radius.",
     "method": {"title": "Area from the radius", "steps": [["Square the radius.", "5² = 25"], ["Multiply by π: the answer in terms of π.", "A = 25π cm²"], ["Use the π button and round.", "78.5 cm²"]]},
     "ido": {"q": "A circle has radius 5 cm. Find its area, in terms of π and to 1 d.p.", "steps": ["5² = 25", "A = 25π cm²", "78.5 cm²"], "graph": circle_r(r=5)},
     "wedo": {"q": "A circle has radius 7 cm. Find its area, in terms of π and to 1 d.p.", "steps": ["7² = 49", "A = 49π cm²", "153.9 cm²"], "graph": circle_r(r=7)}},
    {"change": "from the diameter.",
     "method": {"title": "Area from the diameter", "steps": [["Halve the diameter to get the radius.", "r = 12 ÷ 2 = 6 cm"], ["Square it and multiply by π.", "A = π × 6² = 36π"], ["Round to 1 d.p.", "113.1 cm²"]]},
     "ido": {"q": "A circle has diameter 12 cm. Find its area to 1 d.p.", "steps": ["r = 12 ÷ 2 = 6 cm", "A = π × 6² = 36π", "113.1 cm²"], "graph": circle_r(d=12)},
     "wedo": {"q": "A circle has diameter 18 cm. Find its area to 1 d.p.", "steps": ["r = 18 ÷ 2 = 9 cm", "A = π × 9² = 81π", "254.5 cm²"], "graph": circle_r(d=18)}},
    {"change": "backwards.",
     "method": {"title": "Radius from the area", "steps": [["A = πr², so r² = A ÷ π.", "r² = 50 ÷ π = 15.91…"], ["Square root.", "r = √15.91… = 3.98…"], ["Round to 1 d.p.", "4.0 cm"]]},
     "ido": {"q": "A circle has area 50 cm². Find its radius to 1 d.p.", "steps": ["r² = 50 ÷ π = 15.91…", "r = √15.91… = 3.98…", "4.0 cm"]},
     "wedo": {"q": "A circle has area 200 cm². Find its radius to 1 d.p.", "steps": ["r² = 200 ÷ π = 63.66…", "r = √63.66… = 7.97…", "8.0 cm"]}}],
   "cloze": {"text": "A square on the radius has area r². A circle's area is just over {3} of these squares: exactly {π} times r². So A = π × {r}². Square the radius {before} multiplying by π.",
             "extra": ["2", "d", "after"]},
   "mcqs": [
    {"q": "A circle has radius 4 cm. Its area is…", "opts": ["16π cm²", "8π cm²", "4π cm²", "64π cm²"], "ans": "A",
     "why": ["✓ π × 4²", "That's the circumference: 2 × π × 4", "Forgot to square the radius", "Squared the diameter: π × 8²"], "notes": "Square the radius."},
    {"q": "Why is a circle's area π × r²?", "opts": ["Its slices rearrange into a shape r tall and πr wide", "Because the diameter is 2r", "Because the circumference is 2πr, and area is the same", "It's a rule with no reason"], "ans": "A",
     "why": ["✓ πr × r = πr²", "True, but it doesn't explain the area", "Circumference is a length, not an area", "There's a reason: rearrange the slices"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "A circle has radius 6 cm. Find its area to 1 d.p.",
     "lines": ["A = π × r²", "A = (π × 6)²", "A = 355.3 cm²"], "wrong": 1,
     "why": "Only the radius is squared, not π × 6. A = π × 6² = π × 36 = 113.1 cm².",
     "fix": ["A = π × r²", "A = π × 36", "A = 113.1 cm²"],
     "graph": circle_r(r=6), "notes": "Check: just over 3 radius squares is about 3 × 36 = 108."}],
   "activity": {"title": "Area of a circle", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Write the area in terms of π: A = __π cm².", "a": "81π cm²"},
       {"q": "Use the diagram. Find the area to 1 d.p.", "a": "254.5 cm²"},
       {"q": "Use the diagram. Estimate the area using π ≈ 3.", "a": "243 cm²"}],
     "yellow": [
       {"q": "A circle has radius 3 cm. Find its area to 1 d.p.", "a": "28.3 cm²"},
       {"q": "A circle has diameter 20 cm. Find its area to 1 d.p.", "a": "314.2 cm²"},
       {"q": "A circle has diameter 7 cm. Write its area in terms of π: A = __π cm².", "a": "12.25π cm²"}],
     "red": [
       {"q": "A circle has area 100 cm². Find its radius to 1 d.p.", "a": "5.6 cm"},
       {"q": "A circle has area 64π cm². Find its diameter.", "a": "16 cm"},
       {"q": "Circle A has radius 3 cm. Circle B has radius 6 cm. How many times bigger is B's area than A's?", "a": "4"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A circle has diameter 10 cm. Its area is…", "opts": ["25π cm²", "100π cm²", "10π cm²", "20π cm²"], "ans": "A", "fs": "26",
    "why": ["✓ r = 5, so π × 25", "Used the diameter as the radius", "That's the circumference", "Doubled instead of squaring"], "notes": "Radius first, then square."}},
  {"short": "Nested", "title": "Nested circles", "los": "Objective 2", "sectionAnim": "rings",
   "concept": {"title": "Whole minus hole",
    "points": ["Concentric circles share a centre. The shaded ring is the big circle with the small circle taken away.",
               "Ring area = πR² − πr²: square each radius, multiply by π, then subtract.",
               "It works for any shape with a hole: a circle cut from a square, or small circles inside a big one. Shaded area = whole − hole."],
    "key": "Shaded area = whole − hole",
    "graph": ring(5, 3),
    "notes": "Not π × (5 − 3)²: that's a small circle, not a ring."},
   "pairs": [
    {"change": "a ring.",
     "method": {"title": "Area of a ring", "steps": [["Area of the big circle.", "π × 5² = 25π"], ["Area of the small circle.", "π × 3² = 9π"], ["Subtract, then round.", "16π = 50.3 cm²"]]},
     "ido": {"q": "Find the area of the shaded ring to 1 d.p.", "steps": ["π × 5² = 25π", "π × 3² = 9π", "16π = 50.3 cm²"], "graph": ring(5, 3)},
     "wedo": {"q": "Find the area of the shaded ring to 1 d.p.", "steps": ["π × 8² = 64π", "π × 5² = 25π", "39π = 122.5 cm²"], "graph": ring(8, 5)}},
    {"change": "a circle in a square.",
     "method": {"title": "A circle in a square", "steps": [["Area of the square.", "10 × 10 = 100"], ["Area of the circle: the radius is half the side.", "π × 5² = 78.53…"], ["Subtract, then round.", "21.5 cm²"]]},
     "ido": {"q": "A circle fits exactly inside a square of side 10 cm. Find the shaded area to 1 d.p.", "steps": ["10 × 10 = 100", "π × 5² = 78.53…", "100 − 78.53… = 21.5 cm²"], "graph": sq_circle(10)},
     "wedo": {"q": "A circle fits exactly inside a square of side 6 cm. Find the shaded area to 1 d.p.", "steps": ["6 × 6 = 36", "π × 3² = 28.27…", "36 − 28.27… = 7.7 cm²"], "graph": sq_circle(6)}},
    {"change": "circles inside a circle.",
     "method": {"title": "Two circles inside one", "steps": [["Area of the big circle.", "π × 6² = 36π"], ["Area of both small circles: each radius is half of 6.", "2 × π × 3² = 18π"], ["Subtract, then round.", "18π = 56.5 cm²"]]},
     "ido": {"q": "Two equal circles fit side by side inside a circle of radius 6 cm. Find the shaded area to 1 d.p.", "steps": ["π × 6² = 36π", "2 × π × 3² = 18π", "18π = 56.5 cm²"], "graph": twoin(6)},
     "wedo": {"q": "Two equal circles fit side by side inside a circle of radius 10 cm. Find the shaded area to 1 d.p.", "steps": ["π × 10² = 100π", "2 × π × 5² = 50π", "50π = 157.1 cm²"], "graph": twoin(10)}}],
   "cloze": {"text": "{Concentric} circles share a centre. The ring's area is the big circle {minus} the small circle: π × R² − π × r². Square each {radius} first. Shaded area = whole − {hole}.",
             "extra": ["plus", "diameter", "edge"]},
   "mcqs": [
    {"q": "A ring has outer radius 5 cm and inner radius 3 cm. Its area is…", "opts": ["16π cm²", "4π cm²", "2π cm²", "34π cm²"], "ans": "A",
     "why": ["✓ 25π − 9π", "Subtracted the radii, then squared: (5 − 3)²", "Subtracted the radii and didn't square", "Added the two areas"], "notes": ""},
    {"q": "A circle fits exactly inside a square of side 8 cm. The area of the square NOT covered by the circle is…", "opts": ["64 − 16π cm²", "64 − 64π cm²", "64 − 8π cm²", "16π − 64 cm²"], "ans": "A",
     "why": ["✓ The radius is 4, so the circle is 16π", "Used 8 as the radius", "Used 2 × π × r: that's the circumference", "The wrong way round: it's negative"], "notes": "Whole − hole."}],
   "miscons": [
    {"who": "Noor", "task": "A ring has outer radius 7 cm and inner radius 4 cm. Find its area to 1 d.p.",
     "lines": ["7 − 4 = 3", "π × 3² = 28.3 cm²"], "wrong": 0,
     "why": "Subtracting the radii first gives a small circle of radius 3, not the ring. Find both areas, then subtract: 49π − 16π = 33π = 103.7 cm².",
     "fix": ["π × 7² − π × 4² = 49π − 16π", "= 33π = 103.7 cm²"],
     "graph": ring(7, 4), "notes": "Whole − hole: areas, not radii."}],
   "activity": {"title": "Nested circles", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Write the area of the big circle in terms of π: __π cm².", "a": "36π cm²"},
       {"q": "Use the diagram. Write the area of the small circle in terms of π: __π cm².", "a": "16π cm²"},
       {"q": "Use the diagram. Find the area of the shaded ring to 1 d.p.", "a": "62.8 cm²"}],
     "yellow": [
       {"q": "A ring has outer radius 10 cm and inner radius 6 cm. Find its area to 1 d.p.", "a": "201.1 cm²"},
       {"q": "A circle fits exactly inside a square of side 12 cm. Find the area of the square not covered by the circle, to 1 d.p.", "a": "30.9 cm²"},
       {"q": "A semicircle has diameter 10 cm. Find its area to 1 d.p.", "a": "39.3 cm²"}],
     "red": [
       {"q": "A ring has outer diameter 18 cm and inner diameter 10 cm. Find its area to 1 d.p.", "a": "175.9 cm²"},
       {"q": "Two circles of radius 4 cm fit side by side inside a circle of radius 8 cm. Find the area inside the big circle but outside the small ones, to 1 d.p.", "a": "100.5 cm²"},
       {"q": "A ring has area 45π cm² and inner radius 2 cm. Find its outer radius.", "a": "7 cm"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The target",
    "context": "A target has a red centre of radius 2 cm, a grey ring out to 4 cm, and a blue ring out to 6 cm. All three circles have the same centre.",
    "question": "(a) Write the area of the red centre in terms of π: __π cm². (b) Find the area of the blue ring to 1 d.p. (c) How many times bigger is the whole target's area than the red centre's?",
    "think": ["A = πr² with r = 2.", "The circle of radius 6 minus the circle of radius 4.", "Compare π × 6² with π × 2²."],
    "graph": target((2, 4, 6)),
    "answer": ["(a) π × 2² = 4π cm².", "(b) π × 6² − π × 4² = 36π − 16π = 20π = 62.8 cm².", "(c) 36π ÷ 4π = 9 times."],
    "notes": "Part (c): the radius is 3 times bigger, so the area is 3² = 9 times bigger."},
   "hinge": {"q": "A ring has outer radius 4 cm and inner radius 2 cm. Its area is…", "opts": ["12π cm²", "4π cm²", "2π cm²", "20π cm²"], "ans": "A", "fs": "26",
    "why": ["✓ 16π − 4π", "π × (4 − 2)²", "Subtracted the radii only", "Added the areas"], "notes": "Whole − hole."}}],
 "tiered": {
  "bronze": [
   item("LO1", "A circle has radius 8 cm. Find its area, in terms of π and to 1 d.p.", "64π cm²; 201.1 cm²",
        ["A = π × 8²", "64π cm²", "201.1 cm²"],
        tw("A circle has radius 11 cm. Find its area, in terms of π and to 1 d.p.", "121π cm²; 380.1 cm²", ["A = π × 11²", "121π cm²", "380.1 cm²"])),
   item("LO1", "A circle has diameter 14 cm. Find its area to 1 d.p.", "153.9 cm²",
        ["r = 7 cm", "A = π × 7² = 49π", "153.9 cm²"],
        tw("A circle has diameter 6 cm. Find its area to 1 d.p.", "28.3 cm²", ["r = 3 cm", "A = π × 3² = 9π", "28.3 cm²"])),
   item("LO2", "Use the diagram. Find the area of the shaded ring in terms of π.", "21π cm²",
        ["Big circle: π × 5² = 25π", "Small circle: π × 2² = 4π", "25π − 4π = 21π cm²"],
        tw("Use the diagram. Find the area of the shaded ring in terms of π.", "35π cm²", ["Big circle: π × 6² = 36π", "Small circle: π × 1² = π", "36π − π = 35π cm²"], ring(6, 1)),
        ring(5, 2)),
   item("LO2", "A semicircle has radius 6 cm. Find its area to 1 d.p.", "56.5 cm²",
        ["Whole circle: π × 6² = 36π", "Half: 18π", "56.5 cm²"],
        tw("A semicircle has radius 10 cm. Find its area to 1 d.p.", "157.1 cm²", ["Whole circle: π × 10² = 100π", "Half: 50π", "157.1 cm²"])),
   item("LO1", "Explain why the area of a circle is a bit more than 3 × r².", "A = πr², and π = 3.14… is a bit more than 3.",
        ["A = π × r²", "π is 3.14…", "So A is just over 3 radius squares"],
        tw("A circle has radius 10 cm. Without a calculator, estimate its area. Is the real answer more or less?", "About 300 cm² (3 × 100); the real answer is a bit more (314.2 cm²).", ["Uses π ≈ 3", "3 × 10² = 300 cm²", "More, because π is more than 3"]))],
  "silver": [
   item("LO1", "A circle has area 80 cm². Find its radius to 1 d.p.", "5.0 cm",
        ["r² = 80 ÷ π = 25.46…", "r = √25.46… = 5.04…", "5.0 cm"],
        tw("A circle has area 150 cm². Find its radius to 1 d.p.", "6.9 cm", ["r² = 150 ÷ π = 47.74…", "r = √47.74… = 6.90…", "6.9 cm"])),
   item("LO1", "Circle A has radius 3 cm. Circle B has radius 9 cm. How many times bigger is B's area than A's?", "9",
        ["A: π × 3² = 9π", "B: π × 9² = 81π", "81π ÷ 9π = 9"],
        tw("Circle A has radius 2 cm. Circle B has radius 10 cm. How many times bigger is B's area than A's?", "25", ["A: 4π", "B: 100π", "100π ÷ 4π = 25"])),
   item("LO2", "Use the diagram: a circle fits exactly inside a square of side 14 cm. Find the shaded area to 1 d.p.", "42.1 cm²",
        ["Square: 14 × 14 = 196", "Circle: π × 7² = 153.93…", "196 − 153.93… = 42.1 cm²"],
        tw("Use the diagram: a circle fits exactly inside a square of side 20 cm. Find the shaded area to 1 d.p.", "85.8 cm²", ["Square: 400", "Circle: π × 10² = 314.15…", "85.8 cm²"], sq_circle(20)),
        sq_circle(14)),
   item("LO2", "A ring has outer diameter 16 cm and inner diameter 10 cm. Find its area to 1 d.p.", "122.5 cm²",
        ["Radii: 8 cm and 5 cm", "64π − 25π = 39π", "122.5 cm²"],
        tw("A ring has outer diameter 22 cm and inner diameter 14 cm. Find its area to 1 d.p.", "226.2 cm²", ["Radii: 11 cm and 7 cm", "121π − 49π = 72π", "226.2 cm²"])),
   item("LO2", "Find the area of a quarter circle of radius 10 cm, to 1 d.p.", "78.5 cm²",
        ["Whole circle: π × 10² = 100π", "A quarter: 25π", "78.5 cm²"],
        tw("Find the area of a quarter circle of radius 6 cm, to 1 d.p.", "28.3 cm²", ["Whole circle: π × 6² = 36π", "A quarter: 9π", "28.3 cm²"]))],
  "gold": [
   item("LO2", "Two circles of radius 3 cm fit inside a 12 cm by 6 cm rectangle, touching each other and the sides. Find the area of the rectangle not covered, to 1 d.p.", "15.5 cm²",
        ["Rectangle: 12 × 6 = 72", "Two circles: 2 × π × 3² = 18π = 56.54…", "72 − 56.54… = 15.5 cm²"],
        tw("Two circles of radius 5 cm fit inside a 20 cm by 10 cm rectangle, touching each other and the sides. Find the area of the rectangle not covered, to 1 d.p.", "42.9 cm²",
           ["Rectangle: 200", "Two circles: 50π = 157.07…", "42.9 cm²"], rect_two(5)),
        rect_two(3)),
   item("LO1", "Show that doubling the radius of a circle multiplies its area by 4.", "π × (2r)² = π × 4r² = 4πr²: four times πr².",
        ["New radius 2r", "π × (2r)² = π × 4r²", "= 4 × πr²: four times the area"],
        tw("What happens to the area of a circle when its radius is tripled? Explain.", "It is multiplied by 9: π × (3r)² = 9πr².", ["New radius 3r", "π × (3r)² = 9πr²", "Nine times the area"])),
   item("LO2", "A ring has area 33π cm². Its outer radius is 7 cm. Find its inner radius.", "4 cm",
        ["π × 7² = 49π", "Small circle: 49π − 33π = 16π, so r² = 16", "r = 4 cm"],
        tw("A ring has area 27π cm². Its outer radius is 6 cm. Find its inner radius.", "3 cm", ["π × 6² = 36π", "36π − 27π = 9π, so r² = 9", "r = 3 cm"])),
   item("LO1", "A circle has circumference 10π cm. Find its area in terms of π.", "25π cm²",
        ["πd = 10π, so d = 10 cm", "r = 5 cm", "A = π × 5² = 25π cm²"],
        tw("A circle has circumference 18π cm. Find its area in terms of π.", "81π cm²", ["d = 18 cm", "r = 9 cm", "A = 81π cm²"])),
   item("LO2", "Use the diagram: two equal circles fit side by side inside a circle of radius 12 cm. Find the shaded area to 1 d.p.", "226.2 cm²",
        ["Big circle: π × 12² = 144π", "Each small radius is 6: 2 × π × 6² = 72π", "144π − 72π = 72π = 226.2 cm²"],
        tw("Use the diagram: two equal circles fit side by side inside a circle of radius 8 cm. Find the shaded area to 1 d.p.", "100.5 cm²", ["Big circle: 64π", "Small circles: 2 × π × 4² = 32π", "32π = 100.5 cm²"], twoin(8)),
        twoin(12))]},
 "exitWritten": True,
 "exitA": [{"q": "A circle has radius 6 cm. Find its area to 1 d.p.", "a": "113.1 cm²"},
           {"q": "A ring has outer radius 5 cm and inner radius 4 cm. Find its area to 1 d.p.", "a": "28.3 cm²"}],
 "exitB": [{"q": "A circle has diameter 8 cm. Find its area in terms of π.", "a": "16π cm²"},
           {"q": "A circle fits exactly inside a square of side 4 cm. Find the area not covered by the circle, to 1 d.p.", "a": "3.4 cm²"}],
 "plenary": {"q": "How can you see that a circle's area is π × r²?",
   "follow": "Next lesson: area of sectors.",
   "graph": slices(16),
   "notes": "The slices make a shape r tall and half a circumference (πr) wide: πr × r = πr²."},
}
save(Ld, "u13-l5")
