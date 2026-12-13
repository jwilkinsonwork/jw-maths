# Builds u14-l8.json: Year 8 Unit 14 Lesson 8, Cylinders
# L.O.1 a prism must have flat faces: a cylinder shares a prism's properties but isn't one; its net is two circles and a rectangle 2πr by h
# L.O.2 surface area of a cylinder = 2πr² + 2πrh
import sys, math; sys.path.insert(0, "/home/claude/web/u14lib")
from common import *
from draw14 import cylinder, cylnet, nprism
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
P = math.pi
def d1(x): return round(x + 1e-9, 1)

CY = cylinder(3, 10, rl="3 cm", hl="10 cm"); CY2 = cylinder(2, 5, rl="2 cm", hl="5 cm"); CY4 = cylinder(4, 10, rl="4 cm", hl="10 cm")
N310 = cylnet(3, 10, circ="2π × 3 = 18.8 cm"); N26 = cylnet(2, 6, circ="? cm"); N54 = cylnet(5, 4, circ="2π × 5 = 31.4 cm")
HEXP = nprism(6, 2, 5, hf=[0])

Ld = {
 "id": "U14-L8", "unit": "Year 8 · Volume and surface area of prisms", "title": "Cylinders",
 "objectives": [
  {"n": "1", "short": "Cylinders", "head": "Cylinders and their nets",
   "text": "I can explain why a cylinder isn't a prism even though it has the same cross-section all the way through, and describe its net: two circles and a rectangle 2πr long.",
   "pos": "Understand a prism must have flat faces; understand a cylinder shares several properties with, but is not, a prism; experience visualising the net of a cylinder", "cycle": "Part 1"},
  {"n": "2", "short": "Surface area", "head": "Surface area of a cylinder",
   "text": "I can calculate the surface area of a cylinder: 2πr² + 2πrh, using what I know about circles.",
   "pos": "Be able to calculate the surface area of a cylinder; experience connecting knowledge about circles to solving problems with cylinders", "cycle": "Part 2"}],
 "timing": TIMING("cylinders and their nets", "surface area of a cylinder"), "pace": PACE,
 "resources": "A tin with a paper label to peel off; a cardboard tube. Calculators. Exit ticket B slips.",
 "prereq": [
  {"title": "Circumference", "remind": "C = 2πr (or πd).", "eg": "r = 3: C = 6π = 18.8"},
  {"title": "Area of a circle", "remind": "A = πr².", "eg": "r = 3: A = 9π = 28.3"},
  {"title": "Surface area of a prism", "remind": "2 × area of the cross-section + perimeter × length.", "eg": "2A + PL"}],
 "explore": {"title": "unroll a cylinder",
  "intro": "A guided investigation, then free play. Give a prism more and more sides and watch it turn into a cylinder. Then unroll the cylinder into its net.",
  "prompts": ["What happens to a prism as its cross-section gets more and more sides?", "Why isn't a cylinder a prism?", "What shape is the curved surface when it's unrolled? How long is it?", "How can you find the surface area of a cylinder?"]},
 "keywords": [KW["cylinder"], KW["prism"], KW["cross-section"], KW["net"], KW["surface area"]],
 "doNow": [
  {"tag": "YESTERDAY · U14 L7 Surface area of prisms", "q": "A prism's cross-section has area 10 cm² and perimeter 14 cm. It is 5 cm long. Find its surface area.", "a": "90 cm²"},
  {"tag": "LAST WEEK · U14 L4 Surface area of cuboids", "q": "A cube has edges 5 cm long. Find its surface area.", "a": "150 cm²"},
  {"tag": "LAST MONTH · U12 L8 Bearings and loci", "q": "What shape is the locus of points exactly 3 km from a lighthouse?", "a": "A circle"},
  {"tag": "LAST YEAR · Y7 U15 L12 Distributivity", "q": "Work out 3/7 × 5 + 3/7 × 2.", "a": "3"}],
 "cycles": [
  {"short": "Cylinders", "title": "Cylinders and their nets", "los": "Objective 1", "sectionAnim": "roll",
   "concept": {"title": "Like a prism, but curved",
    "points": ["A cylinder has the same circular cross-section all the way through, like a prism.",
               "But a prism's faces must all be flat (its ends are polygons). A cylinder has a curved surface, so it is not a prism.",
               "Unroll a cylinder: two circles and a rectangle. The rectangle is as long as the circumference (2πr) and as wide as the height."],
    "key": "Net: 2 circles + a rectangle 2πr by h.",
    "graph": N310,
    "notes": "Peel the label off a tin: it's a rectangle as long as the tin's circumference."},
   "pairs": [
    {"change": "prism or not.",
     "method": {"title": "Is it a prism?", "steps": [["Is every slice congruent?", "yes: circles"], ["Are all the faces flat?", "no: the side is curved"], ["Prism needs both.", "a cylinder is not a prism"]]},
     "ido": {"q": "Is a cylinder a prism? Explain.", "steps": ["Congruent circular slices", "But a curved surface", "Not a prism"], "graph": CY},
     "wedo": {"q": "Is a hexagonal prism a prism? Explain.", "steps": ["Congruent hexagon slices", "All faces flat", "Yes"], "graph": HEXP}},
    {"change": "the net.",
     "method": {"title": "The net of a cylinder", "steps": [["Two circles: the ends.", "radius 3 cm"], ["A rectangle as wide as the height.", "10 cm"], ["As long as the circumference.", "2π × 3 = 18.8 cm"]]},
     "ido": {"q": "A cylinder has radius 3 cm and height 10 cm. Describe its net.", "steps": ["2 circles, radius 3 cm", "Rectangle 10 cm wide", "and 18.8 cm long"], "graph": N310},
     "wedo": {"q": "A cylinder has radius 5 cm and height 4 cm. Describe its net.", "steps": ["2 circles, radius 5 cm", "Rectangle 4 cm wide", "and 31.4 cm long"], "graph": N54}},
    {"change": "the ends.",
     "method": {"title": "The area of the ends", "steps": [["Area of one circle: πr².", "π × 3² = 28.3 cm²"], ["There are two.", "2 × 28.3"], ["Total.", "56.5 cm²"]]},
     "ido": {"q": "A cylinder has radius 3 cm. Find the total area of its two ends, to 1 d.p.", "steps": ["π × 9 = 28.27", "× 2", "56.5 cm²"]},
     "wedo": {"q": "A cylinder has radius 4 cm. Find the total area of its two ends, to 1 d.p.", "steps": ["π × 16 = 50.27", "× 2", "100.5 cm²"]}}],
   "cloze": {"text": "A {cylinder} has the same circular cross-section all the way through, but it is not a {prism} because its side is {curved}. Its net is two circles and a rectangle as long as the {circumference}.",
             "extra": ["cone", "flat", "diameter"]},
   "mcqs": [
    {"q": "Why isn't a cylinder a prism?", "opts": ["It has a curved surface", "Its slices aren't congruent", "It has no faces", "It's too round to have a net"], "ans": "A",
     "why": ["✓ A prism's faces must be flat", "They are congruent circles", "It has 2 flat ends", "It does have a net"], "notes": ""},
    {"q": "A cylinder has radius 2 cm. How long is the rectangle in its net?", "opts": ["12.6 cm", "6.3 cm", "12.6 cm²", "4 cm"], "ans": "A",
     "why": ["✓ 2π × 2", "That's π × 2 (used r as d)", "It's a length, not an area", "That's the diameter"], "notes": ""}],
   "miscons": [
    {"who": "Sam", "task": "A cylinder has radius 3 cm and height 10 cm. How long is the rectangle in its net?",
     "lines": ["It goes round the circle", "so it's π × 3 = 9.4 cm"], "wrong": 1,
     "why": "The circumference is 2πr (or πd), not πr: 2 × π × 3 = 18.8 cm.",
     "fix": ["It goes round the circle", "so it's 2 × π × 3 = 18.8 cm"],
     "graph": N310, "notes": ""}],
   "activity": {"title": "Cylinders and their nets", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. How many circles are in the net?", "a": "2"},
       {"q": "Use the diagram. How wide is the rectangle?", "a": "6 cm"},
       {"q": "Use the diagram. How long is the rectangle, to 1 d.p.?", "a": "12.6 cm"}],
     "yellow": [
       {"q": "Is a cylinder a prism?", "a": "No"},
       {"q": "A cylinder has radius 5 cm and height 8 cm. How long is the rectangle in its net, to 1 d.p.?", "a": "31.4 cm"},
       {"q": "The same cylinder: find the area of one end, to 1 d.p.", "a": "78.5 cm²"}],
     "red": [
       {"q": "A cylinder has diameter 10 cm and height 7 cm. Find the area of the rectangle in its net, to 1 d.p.", "a": "219.9 cm²"},
       {"q": "The rectangle in a cylinder's net is 31.4 cm long. What is the radius, to the nearest cm?", "a": "5 cm"},
       {"q": "A label covers the curved surface of a tin with radius 4 cm and height 11 cm. Find the area of the label, to 1 d.p.", "a": "276.5 cm²"}]},
    "graph": {"tier": "green", **N26}},
   "hinge": {"q": "Which describes the net of a cylinder with radius r and height h?", "opts": ["2 circles and a rectangle 2πr by h", "1 circle and a rectangle r by h", "2 circles and a rectangle πr by h", "2 circles and a square"], "ans": "A", "fs": "24",
    "why": ["✓", "Two ends, and the length is the circumference", "2πr, not πr", "Only if h = 2πr"], "notes": ""}},
  {"short": "Surface area", "title": "Surface area of a cylinder", "los": "Objective 2", "sectionAnim": "csa",
   "concept": {"title": "Two circles and a rectangle",
    "points": ["Surface area of a cylinder = the two circles + the rectangle.",
               "Two circles: 2 × πr². Rectangle: 2πr × h.",
               "Surface area = 2πr² + 2πrh. Give answers to 1 d.p., or in terms of π (like 78π) for an exact answer."],
    "key": "SA = 2πr² + 2πrh",
    "graph": CY,
    "notes": "r = 3, h = 10: 18π + 60π = 78π = 245.0 cm²."},
   "pairs": [
    {"change": "step by step.",
     "method": {"title": "Surface area of a cylinder", "steps": [["The two ends: 2πr².", "2 × π × 3² = 56.5"], ["The curved surface: 2πrh.", "2 × π × 3 × 10 = 188.5"], ["Add.", "245.0 cm²"]]},
     "ido": {"q": "Find the surface area of this cylinder, to 1 d.p.", "steps": ["56.5", "188.5", "245.0 cm²"], "graph": CY},
     "wedo": {"q": "Find the surface area of this cylinder, to 1 d.p.", "steps": ["25.1", "62.8", "88.0 cm²"], "graph": CY2}},
    {"change": "in terms of π.",
     "method": {"title": "In terms of π", "steps": [["Ends: 2 × r² lots of π.", "2 × 9 = 18π"], ["Curved: 2 × r × h lots of π.", "2 × 3 × 10 = 60π"], ["Add the πs.", "78π cm²"]]},
     "ido": {"q": "A cylinder has radius 3 cm and height 10 cm. Find its surface area in terms of π.", "steps": ["18π", "60π", "78π cm²"]},
     "wedo": {"q": "A cylinder has radius 5 cm and height 4 cm. Find its surface area in terms of π.", "steps": ["50π", "40π", "90π cm²"]}},
    {"change": "open ends.",
     "method": {"title": "Open cylinders", "steps": [["Decide which faces are there.", "a tin with no lid: 1 end"], ["Find the radius from the diameter.", "8 ÷ 2 = 4"], ["Add what's there.", "16π + 80π = 96π = 301.6 cm²"]]},
     "ido": {"q": "An open tin (no lid) has diameter 8 cm and height 10 cm. Find its outside surface area, to 1 d.p.", "steps": ["1 end", "r = 4", "96π = 301.6 cm²"]},
     "wedo": {"q": "A pipe (no ends) has diameter 6 cm and length 20 cm. Find its curved surface area, to 1 d.p.", "steps": ["No ends", "r = 3", "120π = 377.0 cm²"]}}],
   "cloze": {"text": "Surface area of a cylinder = 2π{r²} for the two ends + 2πr{h} for the curved surface. The rectangle's length is the {circumference}.",
             "extra": ["d", "area", "diameter"]},
   "mcqs": [
    {"q": "A cylinder has radius 2 cm and height 5 cm. What is its surface area, in terms of π?", "opts": ["28π cm²", "24π cm²", "20π cm²", "14π cm²"], "ans": "A",
     "why": ["✓ 8π + 20π", "Check each part: 2 × 4 = 8 and 2 × 2 × 5 = 20", "Only the curved surface", "Forgot to double: 4π + 10π"], "notes": ""},
    {"q": "Which is the curved surface area of a cylinder?", "opts": ["2πrh", "πr²h", "2πr²", "πrh"], "ans": "A",
     "why": ["✓ circumference × height", "That's the volume", "That's the two ends", "Half of it"], "notes": ""}],
   "miscons": [
    {"who": "Noor", "task": "Find the surface area of a cylinder with radius 3 cm and height 10 cm.",
     "lines": ["Ends: π × 3² = 28.3", "Curved: 2 × π × 3 × 10 = 188.5", "Total: 28.3 + 188.5 = 216.8 cm²"], "wrong": 2,
     "why": "There are two ends: 2 × 28.3 = 56.5. Total 56.5 + 188.5 = 245.0 cm².",
     "fix": ["Ends: 2 × π × 3² = 56.5", "Curved: 2 × π × 3 × 10 = 188.5", "Total: 245.0 cm²"],
     "graph": CY, "notes": "Count the faces in the net: 3."}],
   "activity": {"title": "Surface area of a cylinder", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the area of one end, to 1 d.p.", "a": "50.3 cm²"},
       {"q": "Use the diagram. Find the curved surface area, to 1 d.p.", "a": "251.3 cm²"},
       {"q": "Use the diagram. Find the total surface area, to 1 d.p.", "a": "351.9 cm²"}],
     "yellow": [
       {"q": "A cylinder has radius 3 cm and height 5 cm. Find its surface area in terms of π. (Type the number in front of π.)", "a": "48π cm²"},
       {"q": "A cylinder has radius 6 cm and height 10 cm. Find its surface area, to 1 d.p.", "a": "603.2 cm²"},
       {"q": "A cylinder has diameter 10 cm and height 4 cm. Find its surface area, to 1 d.p.", "a": "282.7 cm²"}],
     "red": [
       {"q": "An open tin (no lid) has diameter 8 cm and height 10 cm. Find its outside surface area, to 1 d.p.", "a": "301.6 cm²"},
       {"q": "A cylinder has radius 5 cm and surface area 220π cm². Find its height.", "a": "17 cm"},
       {"q": "A pipe (no ends) has radius 2 cm and is 3 m long. Find its curved surface area in cm², to 1 d.p.", "a": "3769.9 cm²"}]},
    "graph": {"tier": "green", **CY4}},
   "problem": {"title": "Tins of beans",
    "context": "A tin is a cylinder with radius 4 cm and height 11 cm. A paper label covers its curved surface. The tin is made of metal, including both ends.",
    "question": "(a) Find the area of the label, to 1 d.p. (b) Find the area of metal in one tin, to 1 d.p. (c) How many tins can be made from 1 m² of metal (ignoring waste)?",
    "think": ["The label is the rectangle: 2πr × h.", "Metal: the label's area + two ends.", "1 m² = 10 000 cm²."],
    "graph": cylinder(4, 11, rl="4 cm", hl="11 cm"),
    "answer": ["(a) 2 × π × 4 × 11 = 88π = 276.5 cm².", "(b) 88π + 2 × 16π = 120π = 377.0 cm².", "(c) 10 000 ÷ 377.0 = 26.5, so 26 tins."],
    "notes": "Round down in (c): you can't make half a tin."},
   "hinge": {"q": "A cylinder has radius 1 cm and height 1 cm. What is its surface area?", "opts": ["4π cm²", "2π cm²", "3π cm²", "π cm²"], "ans": "A", "fs": "26",
    "why": ["✓ 2π + 2π", "Only one part", "Only one end", "Only one end, no side"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Describe the net of this cylinder.", "2 circles of radius 3 cm and a rectangle 10 cm by 18.8 cm",
        ["2 circles, radius 3", "Rectangle 10 cm wide", "2π × 3 = 18.8 cm long"],
        tw("Use the diagram. Describe the net of this cylinder.", "2 circles of radius 2 cm and a rectangle 5 cm by 12.6 cm", ["2 circles, radius 2", "5 cm wide", "12.6 cm long"], CY2), CY),
   item("LO1", "Explain why a cylinder is not a prism.", "Its side is curved: a prism's faces must all be flat.",
        ["Same circular slices", "But a curved surface", "So not a prism"],
        tw("Give one way a cylinder is like a prism.", "Every slice parallel to its ends is congruent (the same circle).", ["Slice it", "Same circle", "Like a prism"])),
   item("LO1", "A cylinder has radius 7 cm. How long is the rectangle in its net, to 1 d.p.?", "44.0 cm",
        ["Circumference", "2 × π × 7", "44.0 cm"],
        tw("A cylinder has diameter 9 cm. How long is the rectangle in its net, to 1 d.p.?", "28.3 cm", ["Circumference = πd", "π × 9", "28.3 cm"])),
   item("LO2", "A cylinder has radius 2 cm and height 10 cm. Find its curved surface area, to 1 d.p.", "125.7 cm²",
        ["2πrh", "2 × π × 2 × 10", "125.7 cm²"],
        tw("A cylinder has radius 5 cm and height 3 cm. Find its curved surface area, to 1 d.p.", "94.2 cm²", ["2πrh", "2 × π × 5 × 3", "94.2 cm²"])),
   item("LO2", "A cylinder has radius 1 cm and height 4 cm. Find its surface area in terms of π.", "10π cm²",
        ["Ends 2π", "Curved 8π", "10π cm²"],
        tw("A cylinder has radius 2 cm and height 3 cm. Find its surface area in terms of π.", "20π cm²", ["Ends 8π", "Curved 12π", "20π cm²"]))],
  "silver": [
   item("LO2", "Find the surface area of a cylinder with radius 5 cm and height 12 cm, to 1 d.p.", "534.1 cm²",
        ["Ends 50π = 157.1", "Curved 120π = 377.0", "170π = 534.1 cm²"],
        tw("Find the surface area of a cylinder with diameter 6 cm and height 9 cm, to 1 d.p.", "226.2 cm²", ["r = 3: ends 18π", "Curved 54π", "72π = 226.2 cm²"])),
   item("LO2", "A cylinder's curved surface area is 60π cm² and its radius is 3 cm. Find its height.", "10 cm",
        ["2πrh = 60π", "6h = 60", "h = 10 cm"],
        tw("A cylinder's curved surface area is 40π cm² and its height is 5 cm. Find its radius.", "4 cm", ["2πr × 5 = 40π", "10r = 40", "r = 4 cm"])),
   item("LO1", "The rectangle in a cylinder's net is 25.1 cm by 6 cm. The 25.1 cm side wraps round. Find the radius to the nearest cm.", "4 cm",
        ["2πr = 25.1", "r = 25.1 ÷ (2π)", "= 3.99, so 4 cm"],
        tw("The rectangle in a cylinder's net is 18.8 cm long. Find the radius to the nearest cm.", "3 cm", ["2πr = 18.8", "÷ 2π", "3 cm"])),
   item("LO2", "An open-topped bin is a cylinder with radius 15 cm and height 40 cm. Find the area of metal, to the nearest cm².", "4477 cm²",
        ["Base 225π = 706.9", "Side 1200π = 3769.9", "1425π = 4476.8, so 4477 cm²"],
        tw("A cardboard tube (no ends) has radius 2 cm and length 30 cm. Find its area, to 1 d.p.", "377.0 cm²", ["No ends", "120π", "377.0 cm²"])),
   item("LO1", "A rectangle 12 cm by 20 cm is rolled up so the 20 cm sides meet, making a tube 12 cm tall. Find the radius of the tube to 1 d.p.", "3.2 cm",
        ["Circumference = 20", "r = 20 ÷ 2π", "3.2 cm"],
        tw("The same rectangle is rolled the other way (tube 20 cm tall). Find its radius to 1 d.p.", "1.9 cm", ["Circumference = 12", "12 ÷ 2π", "1.9 cm"]))],
  "gold": [
   item("LO2", "A cylinder has radius 3 cm and surface area 66π cm². Find its height.", "8 cm",
        ["Ends 18π", "Curved 66π − 18π = 48π", "6πh = 48π, h = 8 cm"],
        tw("A cylinder has radius 4 cm and surface area 112π cm². Find its height.", "10 cm", ["Ends 32π", "80π", "8πh = 80π, h = 10"])),
   item("LO2", "Which has the bigger surface area: a cylinder with r = 2, h = 8, or one with r = 4, h = 2? By how much (in terms of π)?", "The r = 4, h = 2 cylinder, by 8π cm²",
        ["8π + 32π = 40π", "32π + 16π = 48π", "The second, by 8π cm²"],
        tw("A cylinder's radius is doubled and its height halved. Does its curved surface area change?", "No: 2π(2r)(h/2) = 2πrh", ["2π × 2r × h/2", "= 2πrh", "No change"])),
   item("LO1", "Why can a cylinder's net have its circles anywhere along the rectangle's long edges?", "Every point on the long edge joins the circle's edge, so a circle can touch it anywhere (one on each long edge).",
        ["The long edges wrap round the circles", "Any point can be the join", "One circle on each long edge"],
        tw("Could both circles go on the same long edge of the rectangle? Explain.", "No: they'd both cover the same end.", ["Each long edge is one end", "Both on one edge: same end", "No"])),
   item("LO2", "A cylinder's height equals its diameter. Show its surface area is 6πr².", "2πr² + 2πr × 2r = 2πr² + 4πr² = 6πr²",
        ["h = 2r", "2πr² + 2πr(2r)", "= 6πr²"],
        tw("For that cylinder with r = 5 cm, find the surface area in terms of π.", "150π cm²", ["6πr²", "6π × 25", "150π"])),
   item("LO2", "A tin of radius 4 cm and height 11 cm uses 120π cm² of metal. A company makes the tin 1 cm taller and 1 cm narrower in radius. Does it use more or less metal? By how much, to 1 d.p.?", "Less: 90π instead of 120π, 94.2 cm² less",
        ["New: r = 3, h = 12", "2π × 9 + 2π × 3 × 12 = 18π + 72π = 90π", "120π − 90π = 30π = 94.2 cm² less"],
        tw("Same tin, 1 cm wider in radius and 1 cm shorter. More or less metal, and by how much in terms of π?", "More: 50π + 100π = 150π, 30π more", ["r = 5, h = 10", "50π + 100π = 150π", "30π more"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Why isn't a cylinder a prism?", "a": "It has a curved surface: a prism's faces are all flat"},
           {"q": "Find the surface area of a cylinder with radius 2 cm and height 5 cm, to 1 d.p.", "a": "88.0 cm²"}],
 "exitB": [{"q": "Describe the net of a cylinder.", "a": "2 circles and a rectangle 2πr by h"},
           {"q": "A cylinder has radius 1 cm and height 3 cm. Find its surface area in terms of π.", "a": "8π cm²"}],
 "plenary": {"q": "How is finding the surface area of a cylinder like finding the surface area of a prism?",
   "follow": "Next week: volume.",
   "graph": N310,
   "notes": "Both: 2 × the end + (distance round the end) × length. For a cylinder: 2πr² + 2πr × h."},
}
save(Ld, "u14-l8")
