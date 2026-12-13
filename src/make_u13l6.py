# Builds u13-l6.json: Year 8 Unit 13 Lesson 6, Area of sectors
# L.O.1 sectors as fractions of a circle (angle ÷ 360); area of sectors with friendly angles; the rest of the circle
# L.O.2 area of any sector; proportional reasoning (ratio tables); working backwards to the angle
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw6 import sector, pizza, ring_sector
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
KW["angle at the centre"] = {"word": "Angle at the centre", "meaning": "The angle between the two radii of a sector, at the centre of the circle. All the angles at the centre add up to 360°.", "eg": "a quarter circle: 90°", "match": "The angle between two radii.",
  "tr": dict(zip(LANG, ["الزاوية المركزية", "কেন্দ্রস্থ কোণ", "圆心角", "Angle au centre", "Kąt środkowy", "Ângulo ao centro", "Unghi la centru", "Ángulo central", "Merkez açı", "Центральний кут", "مرکزی زاویہ"]))}
KW["proportional"] = {"word": "Proportional", "meaning": "Two amounts are proportional when doubling one doubles the other, halving one halves the other, and so on.", "eg": "double the angle, double the sector's area", "match": "Grow and shrink together by the same factor.",
  "tr": dict(zip(LANG, ["متناسب", "সমানুপাতিক", "成比例", "Proportionnel", "Proporcjonalny", "Proporcional", "Proporțional", "Proporcional", "Orantılı", "Пропорційний", "متناسب"]))}
KW["major sector"] = {"word": "Major sector", "meaning": "The bigger of the two sectors made by two radii. The smaller one is the minor sector.", "eg": "a 90° slice leaves a 270° major sector", "match": "The bigger slice.",
  "tr": dict(zip(LANG, ["القطاع الأكبر", "বৃহৎ বৃত্তকলা", "优扇形", "Grand secteur", "Wycinek większy", "Setor maior", "Sector mare", "Sector mayor", "Büyük daire dilimi", "Більший сектор", "بڑا قطاع"]))}

ACT1 = sector(10, 90)
ACT2 = sector(6, 100, start=20)

Ld = {
 "id": "U13-L6", "unit": "Year 8 · Circles", "title": "Area of sectors",
 "objectives": [
  {"n": "1", "short": "Fractions", "head": "Sectors as fractions",
   "text": "I can see a sector as a fraction of a whole circle (angle ÷ 360) and use it to find the sector's area.",
   "pos": "Understand sectors as fractions of whole circles", "cycle": "Part 1"},
  {"n": "2", "short": "Any sector", "head": "Area of any sector",
   "text": "I can find the area of a sector with any angle, use proportional reasoning, and work back to the angle.",
   "pos": "Be able to work out the area of sectors given their angle; experience connecting circle geometry to representations of proportional reasoning", "cycle": "Part 2"}],
 "timing": TIMING("sectors as fractions", "area of any sector"), "pace": PACE,
 "resources": "Calculators with a π button. Paper circles to fold into halves, quarters and eighths if you want a hands-on start. Exit ticket B slips.",
 "prereq": [
  {"title": "Area of a circle", "remind": "A = π × r².", "eg": "r = 6 cm: 36π = 113.1 cm²"},
  {"title": "Angles round a point", "remind": "The angles round a point add up to 360°.", "eg": "a quarter turn is 90°"},
  {"title": "Fractions of amounts", "remind": "To find 3/4 of something, divide by 4, then multiply by 3.", "eg": "3/4 of 20 = 15"}],
 "explore": {"title": "slicing a circle",
  "intro": "A guided investigation, then free play. Drag the red dot round the circle to open up a sector, and drag the blue dot to change the radius. The panel shows the fraction of the circle and the sector's area.",
  "prompts": ["What fraction of the circle is a 90° sector? A 120° sector? A 45° sector?", "How do you get the fraction from the angle?", "What happens to the area when you double the angle?", "How could you find the angle from the area?"]},
 "keywords": [KW["sector"], KW["angle at the centre"], KW["arc"], KW["proportional"], KW["major sector"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L5 Area of circles", "q": "A circle has radius 4 cm. Find its area to 1 d.p.", "a": "50.3 cm²"},
  {"tag": "LAST WEEK · U13 L2 Circle constructions", "q": "Two circles each have radius 5 cm, and each passes through the other's centre. How far apart are the centres?", "a": "5 cm"},
  {"tag": "LAST MONTH · U11 L10 Interior and exterior angles of regular polygons", "q": "Find the exterior angle of a regular octagon.", "a": "45°"},
  {"tag": "LAST YEAR · Y7 U15 L2 Modelling multiplication II", "q": "Work out 3/4 of 20.", "a": "15"}],
 "cycles": [
  {"short": "Fractions", "title": "Sectors as fractions", "los": "Objective 1", "sectionAnim": "pie",
   "concept": {"title": "What fraction of the circle?",
    "points": ["A sector is a slice of a circle between two radii, like a slice of pizza.",
               "The angle at the centre tells you the fraction: angle ÷ 360. A 90° sector is 90/360 = 1/4 of the circle.",
               "So the sector's area is that fraction of the circle's area: θ/360 × πr²."],
    "key": "Sector area = θ/360 × πr²",
    "graph": sector(6, 90),
    "notes": "Four 90° sectors fill the circle, so each one is a quarter."},
   "pairs": [
    {"change": "a quarter of a circle.",
     "method": {"title": "Area of a sector", "steps": [["The fraction of the circle: angle ÷ 360.", "90/360 = 1/4"], ["The area of the whole circle.", "π × 6² = 36π"], ["Take that fraction, then round.", "1/4 × 36π = 9π = 28.3 cm²"]]},
     "ido": {"q": "Find the area of the sector, in terms of π and to 1 d.p.", "steps": ["90/360 = 1/4", "π × 6² = 36π", "1/4 × 36π = 9π = 28.3 cm²"], "graph": sector(6, 90)},
     "wedo": {"q": "Find the area of the sector, in terms of π and to 1 d.p.", "steps": ["270/360 = 3/4", "π × 4² = 16π", "3/4 × 16π = 12π = 37.7 cm²"], "graph": sector(4, 270)}},
    {"change": "simplify the fraction first.",
     "method": {"title": "Simplify, then use the fraction", "steps": [["Simplify angle ÷ 360.", "120/360 = 1/3"], ["The area of the whole circle.", "π × 9² = 81π"], ["Take that fraction, then round.", "1/3 × 81π = 27π = 84.8 cm²"]]},
     "ido": {"q": "A sector has angle 120° and radius 9 cm. Find its area to 1 d.p.", "steps": ["120/360 = 1/3", "π × 9² = 81π", "1/3 × 81π = 27π = 84.8 cm²"], "graph": sector(9, 120)},
     "wedo": {"q": "A sector has angle 60° and radius 12 cm. Find its area to 1 d.p.", "steps": ["60/360 = 1/6", "π × 12² = 144π", "1/6 × 144π = 24π = 75.4 cm²"], "graph": sector(12, 60)}},
    {"change": "the rest of the circle.",
     "method": {"title": "The major sector", "steps": [["The angle that's left.", "360 − 90 = 270°: 3/4 of the circle"], ["The area of the whole circle.", "π × 10² = 100π"], ["Take that fraction, then round.", "3/4 × 100π = 75π = 235.6 cm²"]]},
     "ido": {"q": "A 90° sector is cut out of a circle of radius 10 cm. Find the area that is left, to 1 d.p.", "steps": ["360 − 90 = 270°: 3/4 of the circle", "π × 10² = 100π", "3/4 × 100π = 75π = 235.6 cm²"], "graph": sector(10, 90, cut=True)},
     "wedo": {"q": "A 60° sector is cut out of a circle of radius 6 cm. Find the area that is left, to 1 d.p.", "steps": ["360 − 60 = 300°: 5/6 of the circle", "π × 6² = 36π", "5/6 × 36π = 30π = 94.2 cm²"], "graph": sector(6, 60, cut=True)}}],
   "cloze": {"text": "A sector's angle ÷ {360} gives the fraction of the circle. 90° is one {quarter}. The sector's area is that {fraction} of πr². The rest of the circle has angle 360° − θ.",
             "extra": ["180", "half", "radius"]},
   "mcqs": [
    {"q": "What fraction of a circle is a sector of 72°?", "opts": ["1/5", "1/4", "72/100", "1/72"], "ans": "A",
     "why": ["✓ 72/360 = 1/5", "That's 90°", "Out of 360, not 100", "That's a 5° sector"], "notes": "Angle ÷ 360."},
    {"q": "A circle has area 30 cm². What's the area of a 120° sector of it?", "opts": ["10 cm²", "90 cm²", "15 cm²", "3 cm²"], "ans": "A",
     "why": ["✓ 120/360 = 1/3, and 1/3 of 30 = 10", "Multiplied by 3 instead of dividing", "Took 120° as half the circle", "Divided by 10, not 3"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "A sector has angle 60° and radius 6 cm. Find its area in terms of π.",
     "lines": ["60/360 = 1/6", "1/6 × π × 6 = π", "area = π cm²"], "wrong": 1,
     "why": "The whole circle's area is π × 6² = 36π, not π × 6. So the sector is 1/6 × 36π = 6π cm².",
     "fix": ["60/360 = 1/6", "1/6 × π × 6² = 1/6 × 36π", "area = 6π cm²"],
     "graph": sector(6, 60), "notes": "Square the radius: the area of a circle is πr²."}],
   "activity": {"title": "Sectors as fractions", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. What fraction of the circle is the sector?", "a": "1/4"},
       {"q": "Use the diagram. Write the area of the whole circle in terms of π: __π cm².", "a": "100π cm²"},
       {"q": "Use the diagram. Find the area of the sector to 1 d.p.", "a": "78.5 cm²"}],
     "yellow": [
       {"q": "A sector has angle 180° and radius 8 cm. Find its area to 1 d.p.", "a": "100.5 cm²"},
       {"q": "A sector has angle 120° and radius 3 cm. Find its area to 1 d.p.", "a": "9.4 cm²"},
       {"q": "A sector has angle 45° and radius 4 cm. Write its area in terms of π: __π cm².", "a": "2π cm²"}],
     "red": [
       {"q": "A 90° sector is cut out of a circle of radius 8 cm. Find the area that is left, to 1 d.p.", "a": "150.8 cm²"},
       {"q": "A circle has area 72 cm². Find the area of a 40° sector of it.", "a": "8 cm²"},
       {"q": "A sector has area 9π cm² and radius 6 cm. Find its angle.", "a": "90°"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "A sector has angle 90° and radius 4 cm. Its area is…", "opts": ["4π cm²", "16π cm²", "π cm²", "8π cm²"], "ans": "A", "fs": "26",
    "why": ["✓ 1/4 of 16π", "That's the whole circle", "1/4 of 4π: didn't square the radius", "Half of 16π: 90° is a quarter, not a half"], "notes": "Fraction × whole circle."}},
  {"short": "Any sector", "title": "Area of any sector", "los": "Objective 2", "sectionAnim": "sweep",
   "concept": {"title": "Area is proportional to the angle",
    "points": ["For any angle: sector area = θ ÷ 360 × π × r². Type it into your calculator in one go.",
               "Double the angle and you double the area: area and angle are proportional. A ratio table shows this.",
               "Working backwards: angle = sector area ÷ circle area × 360."],
    "key": "θ/360 = sector area ÷ circle area",
    "graph": sector(5, 140, start=10),
    "notes": "140° isn't a friendly fraction, so use θ ÷ 360 on the calculator."},
   "pairs": [
    {"change": "any angle.",
     "method": {"title": "Area of any sector", "steps": [["Write the fraction.", "140/360"], ["Multiply by the circle's area.", "140 ÷ 360 × π × 5²"], ["Calculate, then round.", "30.5 cm²"]]},
     "ido": {"q": "A sector has angle 140° and radius 5 cm. Find its area to 1 d.p.", "steps": ["140/360", "140 ÷ 360 × π × 5²", "30.5 cm²"], "graph": sector(5, 140, start=10)},
     "wedo": {"q": "A sector has angle 75° and radius 8 cm. Find its area to 1 d.p.", "steps": ["75/360", "75 ÷ 360 × π × 8²", "41.9 cm²"], "graph": sector(8, 75, start=10)}},
    {"change": "a ratio table.",
     "method": {"title": "Ratio table", "steps": [["Start with the whole circle.", "360° → 100π"], ["Divide to get an easy angle.", "36° → 10π (÷ 10)"], ["Multiply up to the angle you want.", "108° → 30π = 94.2 cm² (× 3)"]]},
     "ido": {"q": "A circle has radius 10 cm. Use a ratio table to find the area of a 108° sector, to 1 d.p.", "steps": ["360° → 100π", "36° → 10π (÷ 10)", "108° → 30π = 94.2 cm² (× 3)"]},
     "wedo": {"q": "A circle has radius 6 cm. Use a ratio table to find the area of a 150° sector, to 1 d.p.", "steps": ["360° → 36π", "30° → 3π (÷ 12)", "150° → 15π = 47.1 cm² (× 5)"]}},
    {"change": "backwards.",
     "method": {"title": "The angle from the area", "steps": [["The area of the whole circle.", "π × 6² = 36π"], ["What fraction of it is the sector?", "12π ÷ 36π = 1/3"], ["That fraction of 360°.", "1/3 × 360 = 120°"]]},
     "ido": {"q": "A sector of a circle of radius 6 cm has area 12π cm². Find its angle.", "steps": ["π × 6² = 36π", "12π ÷ 36π = 1/3", "1/3 × 360 = 120°"]},
     "wedo": {"q": "A sector of a circle of radius 10 cm has area 15π cm². Find its angle.", "steps": ["π × 10² = 100π", "15π ÷ 100π = 15/100", "15/100 × 360 = 54°"]}}],
   "cloze": {"text": "A sector's area is {proportional} to its angle: double the angle, double the {area}. θ ÷ 360 = sector area ÷ {circle} area. To find the angle, multiply the fraction by {360}.",
             "extra": ["equal", "radius", "100"]},
   "mcqs": [
    {"q": "A 40° sector has area 7 cm². What's the area of an 80° sector of the same circle?", "opts": ["14 cm²", "49 cm²", "7 cm²", "28 cm²"], "ans": "A",
     "why": ["✓ Double the angle, double the area", "Squared the area", "The angle doubled, so the area must change", "× 4: that's what doubling the radius does"], "notes": "Area is proportional to the angle."},
    {"q": "A sector is a quarter of its circle's area. Its angle is…", "opts": ["90°", "25°", "4°", "45°"], "ans": "A",
     "why": ["✓ 1/4 of 360°", "Took a quarter of 100", "360 ÷ 90", "That's an eighth"], "notes": ""}],
   "miscons": [
    {"who": "Ava", "task": "A sector of a circle of radius 5 cm has area 15 cm². Find its angle to the nearest degree.",
     "lines": ["whole circle = π × 5² = 78.5 cm²", "angle = 78.5 ÷ 15 × 360", "= 1884°"], "wrong": 1,
     "why": "The fraction is sector ÷ whole, not whole ÷ sector. 15 ÷ 78.5… × 360 = 68.7…, so 69°. An angle bigger than 360° is a warning sign.",
     "fix": ["whole circle = π × 5² = 78.5 cm²", "angle = 15 ÷ 78.5… × 360", "= 69°"],
     "graph": sector(5, 69, start=10, t_lab="?"), "notes": "Sanity check: 15 is about a fifth of 78.5, and a fifth of 360° is 72°."}],
   "activity": {"title": "Area of any sector", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the area of the whole circle to 1 d.p.", "a": "113.1 cm²"},
       {"q": "Use the diagram. Find the area of the sector to 1 d.p.", "a": "31.4 cm²"},
       {"q": "Use the diagram. Find the area of the rest of the circle to 1 d.p.", "a": "81.7 cm²"}],
     "yellow": [
       {"q": "A sector has angle 72° and radius 10 cm. Find its area to 1 d.p.", "a": "62.8 cm²"},
       {"q": "A sector has angle 135° and radius 4 cm. Find its area to 1 d.p.", "a": "18.8 cm²"},
       {"q": "A sector has angle 200° and radius 9 cm. Find its area to 1 d.p.", "a": "141.4 cm²"}],
     "red": [
       {"q": "A sector of a circle of radius 10 cm has area 25π cm². Find its angle.", "a": "90°"},
       {"q": "A sector of a circle of radius 4 cm has area 20 cm². Find its angle to the nearest degree.", "a": "143°"},
       {"q": "A 30° sector has area 5 cm². Find the area of the whole circle.", "a": "60 cm²"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The pizza",
    "context": "A pizza has diameter 30 cm. It is cut into 8 equal slices, and Kai eats 3 of them.",
    "question": "(a) Find the angle of one slice. (b) Find the area of one slice to 1 d.p. (c) Find the area of pizza that is left, to 1 d.p.",
    "think": ["The 8 angles at the centre add up to 360°.", "r = 15 cm. One slice is 1/8 of π × 15².", "5 slices are left: 5/8 of the pizza."],
    "graph": pizza(8, 3),
    "answer": ["(a) 360 ÷ 8 = 45°.", "(b) 1/8 × π × 15² = 28.125π = 88.4 cm².", "(c) 5/8 × π × 15² = 140.625π = 441.8 cm²."],
    "notes": "Part (c): 5 × 88.4 = 442.0 comes from a rounded answer. Use 5/8 of the exact area."},
   "hinge": {"q": "A sector of a circle of radius 6 cm has area 6π cm². Its angle is…", "opts": ["60°", "6°", "36°", "90°"], "ans": "A", "fs": "26",
    "why": ["✓ 6π ÷ 36π = 1/6, and 1/6 of 360° = 60°", "Used the area as the angle", "Used r² as the angle", "90° would be 9π"], "notes": "Fraction of the circle × 360."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the area of the sector, in terms of π and to 1 d.p.", "16π cm²; 50.3 cm²",
        ["90/360 = 1/4", "1/4 × π × 8² = 16π", "50.3 cm²"],
        tw("Use the diagram. Find the area of the sector, in terms of π and to 1 d.p.", "36π cm²; 113.1 cm²", ["90/360 = 1/4", "1/4 × π × 12² = 36π", "113.1 cm²"], sector(12, 90)),
        sector(8, 90)),
   item("LO1", "A sector has angle 120° and radius 6 cm. Find its area to 1 d.p.", "37.7 cm²",
        ["120/360 = 1/3", "1/3 × π × 6² = 12π", "37.7 cm²"],
        tw("A sector has angle 60° and radius 9 cm. Find its area to 1 d.p.", "42.4 cm²", ["60/360 = 1/6", "1/6 × π × 9² = 13.5π", "42.4 cm²"])),
   item("LO2", "A sector has angle 80° and radius 5 cm. Find its area to 1 d.p.", "17.5 cm²",
        ["80/360", "80 ÷ 360 × π × 5²", "17.5 cm²"],
        tw("A sector has angle 100° and radius 7 cm. Find its area to 1 d.p.", "42.8 cm²", ["100/360", "100 ÷ 360 × π × 7²", "42.8 cm²"])),
   item("LO1", "What fraction of a circle is a sector of angle 40°? Give it in its simplest form.", "1/9",
        ["40/360", "Divide top and bottom by 40", "1/9"],
        tw("What fraction of a circle is a sector of angle 150°? Give it in its simplest form.", "5/12", ["150/360", "Divide top and bottom by 30", "5/12"])),
   item("LO1", "Explain why a 90° sector is a quarter of its circle.", "The angles at the centre add up to 360°, and 90 ÷ 360 = 1/4: four 90° sectors fill the circle.",
        ["Angles at the centre add up to 360°", "90 ÷ 360 = 1/4", "Four 90° sectors make the whole circle"],
        tw("Explain why two 180° sectors make a whole circle.", "180° + 180° = 360°, the full angle at the centre: each is half the circle.", ["180 + 180 = 360", "360° is the whole way round", "Each is 1/2 of the circle"]))],
  "silver": [
   item("LO2", "A sector of a circle of radius 8 cm has area 16π cm². Find its angle.", "90°",
        ["Whole circle: 64π", "16π ÷ 64π = 1/4", "1/4 × 360 = 90°"],
        tw("A sector of a circle of radius 9 cm has area 27π cm². Find its angle.", "120°", ["Whole circle: 81π", "27π ÷ 81π = 1/3", "1/3 × 360 = 120°"])),
   item("LO2", "A 45° sector has area 12 cm². Find the area of the whole circle.", "96 cm²",
        ["45° is 1/8 of the circle", "So the circle is 8 × 12", "96 cm²"],
        tw("A 60° sector has area 7 cm². Find the area of the whole circle.", "42 cm²", ["60° is 1/6 of the circle", "6 × 7", "42 cm²"])),
   item("LO1", "Use the diagram: a 90° sector is removed from a circle of radius 6 cm. Find the area that is left, to 1 d.p.", "84.8 cm²",
        ["270° is left: 3/4 of the circle", "3/4 × π × 6² = 27π", "84.8 cm²"],
        tw("Use the diagram: a 90° sector is removed from a circle of radius 10 cm. Find the area that is left, to 1 d.p.", "235.6 cm²", ["3/4 of the circle", "3/4 × π × 10² = 75π", "235.6 cm²"], sector(10, 90, cut=True)),
        sector(6, 90, cut=True)),
   item("LO2", "A sector has angle 210° and its circle has diameter 12 cm. Find its area to 1 d.p.", "66.0 cm²",
        ["r = 6 cm", "210 ÷ 360 × π × 6² = 21π", "66.0 cm²"],
        tw("A sector has angle 150° and its circle has diameter 20 cm. Find its area to 1 d.p.", "130.9 cm²", ["r = 10 cm", "150 ÷ 360 × π × 10²", "130.9 cm²"])),
   item("LO2", "Two sectors of the same circle have angles 50° and 150°. The smaller one has area 8 cm². Find the area of the bigger one.", "24 cm²",
        ["150° is 3 × 50°", "Area is proportional to the angle", "3 × 8 = 24 cm²"],
        tw("Two sectors of the same circle have angles 40° and 100°. The smaller one has area 6 cm². Find the area of the bigger one.", "15 cm²", ["100° is 2.5 × 40°", "Area is proportional to the angle", "2.5 × 6 = 15 cm²"]))],
  "gold": [
   item("LO2", "A sector of a circle of radius 5 cm has area 30 cm². Find its angle to the nearest degree.", "138°",
        ["Whole circle: π × 5² = 78.53…", "30 ÷ 78.53… = 0.381…", "0.381… × 360 = 137.5…: 138°"],
        tw("A sector of a circle of radius 7 cm has area 50 cm². Find its angle to the nearest degree.", "117°", ["Whole circle: π × 7² = 153.93…", "50 ÷ 153.93… = 0.324…", "× 360 = 116.9…: 117°"])),
   item("LO2", "A sector has angle 60° and area 24π cm². Find the radius of its circle.", "12 cm",
        ["60° is 1/6 of the circle", "Whole circle: 6 × 24π = 144π", "r² = 144, so r = 12 cm"],
        tw("A sector has angle 90° and area 25π cm². Find the radius of its circle.", "10 cm", ["90° is 1/4", "Whole circle: 100π", "r = 10 cm"])),
   item("LO1", "A circle is cut into three sectors with angles 90°, 120° and x°. Find x, and the fraction of the circle the x° sector is.", "x = 150; 5/12",
        ["The angles add up to 360°", "x = 360 − 90 − 120 = 150", "150/360 = 5/12"],
        tw("A circle is cut into three sectors with angles 100°, 140° and x°. Find x, and the fraction of the circle the x° sector is.", "x = 120; 1/3", ["Angles add up to 360°", "x = 120", "120/360 = 1/3"])),
   item("LO2", "Show that a sector with angle θ and radius 2r has 4 times the area of a sector with angle θ and radius r.", "θ/360 × π × (2r)² = θ/360 × 4πr² = 4 × (θ/360 × πr²).",
        ["θ/360 × π × (2r)²", "(2r)² = 4r²", "= 4 × θ/360 × πr²"],
        tw("A sector's radius is halved and its angle is doubled. What happens to its area? Explain.", "It halves: doubling the angle doubles the area, halving the radius divides it by 4.", ["Angle × 2: area × 2", "Radius ÷ 2: area ÷ 4", "Overall ÷ 2"])),
   item("LO2", "Use the diagram: the shaded shape is a 90° sector of radius 10 cm with a 90° sector of radius 6 cm taken away. Find its area to 1 d.p.", "50.3 cm²",
        ["Big sector: 1/4 × π × 10² = 25π", "Small sector: 1/4 × π × 6² = 9π", "25π − 9π = 16π = 50.3 cm²"],
        tw("Use the diagram: the shaded shape is a 60° sector of radius 12 cm with a 60° sector of radius 6 cm taken away. Find its area to 1 d.p.", "56.5 cm²",
           ["Big sector: 1/6 × 144π = 24π", "Small sector: 1/6 × 36π = 6π", "18π = 56.5 cm²"], ring_sector(12, 6, 60)),
        ring_sector(10, 6, 90))]},
 "exitWritten": True,
 "exitA": [{"q": "A sector has angle 90° and radius 10 cm. Find its area to 1 d.p.", "a": "78.5 cm²"},
           {"q": "A sector has angle 50° and radius 6 cm. Find its area to 1 d.p.", "a": "15.7 cm²"}],
 "exitB": [{"q": "What fraction of a circle is a sector of 120°?", "a": "1/3"},
           {"q": "A sector of a circle of radius 4 cm has area 4π cm². Find its angle.", "a": "90°"}],
 "plenary": {"q": "Why is a 120° sector one third of its circle?",
   "follow": "Next lesson: area and perimeter of compound shapes.",
   "graph": sector(6, 120),
   "notes": "Three 120° sectors make 360°: the whole way round."},
}
save(Ld, "u13-l6")
