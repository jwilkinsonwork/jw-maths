# Builds u13-l8.json: Year 8 Unit 13 Lesson 8, Area and perimeter of compound shapes (2): running tracks
# L.O.1 lap lengths: 2 straights + one circle; outer lanes and the stagger (π × 2w per lane, whatever the straights)
# L.O.2 areas: inside the track (rectangle + circle); a lane (two rectangles + a ring); working from the lap length; efficient strategies
import sys, math; sys.path.insert(0, "/home/claude/web/u13lib")
from common import *
from draw8 import stadium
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
KW["straight"] = {"word": "Straight", "meaning": "One of the two straight sides of a running track, between the bends.", "eg": "a 400 m track has straights of about 84 m", "match": "The straight part of a track.",
  "tr": dict(zip(LANG, ["الخط المستقيم", "সরলরেখা অংশ", "直道", "Ligne droite", "Prosta", "Reta", "Linie dreaptă", "Recta", "Düzlük", "Пряма", "سیدھا حصہ"]))}
KW["bend"] = {"word": "Bend", "meaning": "One of the two curved ends of a running track: a semicircle.", "eg": "two bends make one whole circle", "match": "The curved end of a track.",
  "tr": dict(zip(LANG, ["المنعطف", "বাঁক", "弯道", "Virage", "Łuk", "Curva", "Curbă", "Curva", "Viraj", "Віраж", "موڑ"]))}
KW["lane"] = {"word": "Lane", "meaning": "One of the strips that runners stay in. Each lane further out has wider bends.", "eg": "lanes are 1.22 m wide", "match": "A runner's strip of the track.",
  "tr": dict(zip(LANG, ["حارة", "লেন", "跑道", "Couloir", "Tor", "Pista", "Culoar", "Carril", "Kulvar", "Доріжка", "لین"]))}
KW["stagger"] = {"word": "Stagger", "meaning": "How far ahead an outer lane starts, so every runner runs the same distance.", "eg": "1 m lanes: each lane starts 2π m ahead", "match": "The head start for outer lanes.",
  "tr": dict(zip(LANG, ["البداية المتدرجة", "স্তরিত শুরু", "梯次起跑", "Décalage", "Przesunięcie startu", "Partida escalonada", "Start decalat", "Salida escalonada", "Kademeli start", "Зміщений старт", "آگے سے آغاز"]))}
KW["ring"] = {"word": "Ring (annulus)", "meaning": "The shape between two circles with the same centre: the big circle with the small one taken away.", "eg": "the two curved parts of a lane make a ring", "match": "Between two circles with the same centre.",
  "tr": dict(zip(LANG, ["حلقة", "বলয়", "圆环", "Couronne", "Pierścień", "Coroa circular", "Coroană circulară", "Corona circular", "Halka", "Кільце", "حلقہ"]))}

ACT1 = stadium(90, 60)
ACT2 = stadium(90, 60)

Ld = {
 "id": "U13-L8", "unit": "Year 8 · Circles", "title": "Area and perimeter of compound shapes (2)",
 "objectives": [
  {"n": "1", "short": "Laps", "head": "Running tracks: lap lengths",
   "text": "I can find the length of a lap of a running track, and explain how far ahead each outer lane must start.",
   "pos": "Experience modifying calculations to solve problems involving circumference and area of circles; be able to form strategies of calculation to solve problems involving circumference and area of circles", "cycle": "Part 1"},
  {"n": "2", "short": "Areas", "head": "Running tracks: areas",
   "text": "I can find the area inside a running track and the area of a lane, choosing an efficient method.",
   "pos": "Experience connecting written calculations to representations of area of circles and perimeter; be able to form strategies of calculation to solve problems involving circumference and area of circles", "cycle": "Part 2"}],
 "timing": TIMING("lap lengths", "areas of tracks"), "pace": PACE,
 "resources": "Calculators with a π button. A photo or video of a 400 m race start shows the stagger well. Exit ticket B slips.",
 "prereq": [
  {"title": "Circumference", "remind": "C = π × d.", "eg": "d = 60 m: 60π = 188.5 m"},
  {"title": "Area of a circle", "remind": "A = π × r².", "eg": "r = 30 m: 900π = 2827.4 m²"},
  {"title": "Area of a ring", "remind": "Big circle − small circle: πR² − πr².", "eg": "R = 31, r = 30: 61π"}],
 "explore": {"title": "designing a running track",
  "intro": "A guided investigation, then free play. Drag the straight and the bend to design a track, then add lanes and see how much further the outer lanes run.",
  "prompts": ["Why do the two bends make one whole circle?", "How much longer is a lap one lane further out? Does it depend on the straights?", "How would you find the area of one lane?", "What's the quickest way to find the area inside a track?"]},
 "keywords": [KW["straight"], KW["bend"], KW["lane"], KW["stagger"], KW["ring"]],
 "doNow": [
  {"tag": "YESTERDAY · U13 L7 Area and perimeter of compound shapes (1)", "q": "A 90° sector has radius 4 cm. Find its perimeter to 1 d.p.", "a": "14.3 cm"},
  {"tag": "LAST WEEK · U13 L4 Perimeter of compound shapes", "q": "A rectangle 10 cm by 4 cm has a semicircle on each 4 cm end. Find its perimeter to 1 d.p.", "a": "32.6 cm"},
  {"tag": "LAST MONTH · U11 L12 Angle notation", "q": "In triangle ABC, angle ABC = 50° and angle BCA = 60°. Find angle CAB.", "a": "70°"},
  {"tag": "LAST YEAR · Y7 U15 L4 Multiplying fractions II", "q": "Work out 0.3 × 0.4.", "a": "0.12"}],
 "cycles": [
  {"short": "Laps", "title": "Running tracks: lap lengths", "los": "Objective 1", "sectionAnim": "laps",
   "concept": {"title": "Two straights and one circle",
    "points": ["A running track is a rectangle with a semicircle on each end. The two semicircular bends together make one whole circle.",
               "Lap length = 2 × straight + π × d, where d is the distance across the bends.",
               "Each lane further out makes d bigger by 2 lane widths, so the lap grows by π × 2w, however long the straights are. That's why outer lanes start further ahead."],
    "key": "Lap = 2L + πd",
    "graph": stadium(100, 60),
    "notes": "Ask: which part of the lap changes when you move out a lane? Only the bends."},
   "pairs": [
    {"change": "a lap.",
     "method": {"title": "Length of a lap", "steps": [["The two straights.", "2 × 100 = 200 m"], ["The two bends make one circle.", "π × 60 = 188.49…"], ["Add, then round.", "388.5 m"]]},
     "ido": {"q": "A track has straights of 100 m and bends of diameter 60 m. Find the length of a lap to 1 d.p.", "steps": ["2 × 100 = 200 m", "π × 60 = 188.49…", "388.5 m"], "graph": stadium(100, 60)},
     "wedo": {"q": "A track has straights of 80 m and bends of diameter 70 m. Find the length of a lap to 1 d.p.", "steps": ["2 × 80 = 160 m", "π × 70 = 219.91…", "379.9 m"], "graph": stadium(80, 70)}},
    {"change": "an outer lane.",
     "method": {"title": "One lane further out", "steps": [["The straights don't change.", "2 × 100 = 200 m"], ["The bends are 2 lane widths wider across.", "d = 60 + 2 × 1 = 62 m: π × 62 = 194.77…"], ["Add, then round.", "394.8 m"]]},
     "ido": {"q": "Lane 1's inside edge has straights of 100 m and bends of diameter 60 m. Lanes are 1 m wide. Find the length of lane 2's inside edge to 1 d.p.", "steps": ["2 × 100 = 200 m", "d = 62 m: π × 62 = 194.77…", "394.8 m"], "graph": stadium(100, 60, lanes=2, w=1, shade="none", lab_w=True)},
     "wedo": {"q": "Lane 1's inside edge has straights of 80 m and bends of diameter 70 m. Lanes are 1.5 m wide. Find the length of lane 2's inside edge to 1 d.p.", "steps": ["2 × 80 = 160 m", "d = 73 m: π × 73 = 229.33…", "389.3 m"], "graph": stadium(80, 70, lanes=2, w=1.5, shade="none", lab_w=True)}},
    {"change": "the stagger.",
     "method": {"title": "How far ahead?", "steps": [["Only the bends change: d grows by 2 lane widths.", "2 × 1 = 2 m"], ["Extra distance = π × the extra diameter.", "π × 2 = 6.28…"], ["So lane 2 starts this far ahead.", "6.3 m"]]},
     "ido": {"q": "Lanes are 1 m wide. How much further is a lap in lane 2 than in lane 1? Give your answer to 1 d.p.", "steps": ["d grows by 2 × 1 = 2 m", "π × 2 = 6.28…", "6.3 m"]},
     "wedo": {"q": "Lanes are 1.2 m wide. How much further is a lap in lane 3 than in lane 1? Give your answer to 1 d.p.", "steps": ["d grows by 4 × 1.2 = 4.8 m", "π × 4.8 = 15.07…", "15.1 m"]}}],
   "cloze": {"text": "A track's two bends make one whole {circle}. Lap = 2 × the {straight} + π × d. Moving out one lane adds π × {2w}, however long the straights are, so outer lanes start {ahead}.",
             "extra": ["square", "radius", "behind"]},
   "mcqs": [
    {"q": "A track has straights of 90 m and bends of diameter 70 m. A lap is…", "opts": ["180 + 70π m", "90 + 70π m", "180 + 35π m", "180 + 140π m"], "ans": "A",
     "why": ["✓ Two straights, and the two bends make one circle", "Only one straight", "Used the radius", "Two whole circles"], "notes": ""},
    {"q": "Lanes are 1 m wide. Moving out one lane makes a lap longer by…", "opts": ["2π m", "π m", "4π m", "1 m"], "ans": "A",
     "why": ["✓ d grows by 2 m, so π × 2", "Grew d by only 1 m", "Grew d by 4 m", "The bends grow, not just the width"], "notes": "Only the bends change."}],
   "miscons": [
    {"who": "Zara", "task": "A track has straights of 100 m and bends of diameter 60 m. Find the length of a lap to 1 d.p.",
     "lines": ["two straights: 200 m", "two bends: 2 × π × 60 = 377.0 m", "lap: 577.0 m"], "wrong": 1,
     "why": "Each bend is a semicircle, so the two bends make ONE circle of diameter 60 m: π × 60 = 188.5 m. The lap is 388.5 m.",
     "fix": ["two straights: 200 m", "two bends = one circle: π × 60 = 188.5 m", "lap: 388.5 m"],
     "graph": stadium(100, 60), "notes": "Sanity check: a real track is 400 m, not nearly 600 m."}],
   "activity": {"title": "Lap lengths", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the total length of the two straights.", "a": "180 m"},
       {"q": "Use the diagram. Find the total length of the two bends to 1 d.p.", "a": "188.5 m"},
       {"q": "Use the diagram. Find the length of a lap to 1 d.p.", "a": "368.5 m"}],
     "yellow": [
       {"q": "A track has straights of 85 m and bends of diameter 72 m. Find the length of a lap to 1 d.p.", "a": "396.2 m"},
       {"q": "A track has straights of 100 m and bends of radius 32 m. Find the length of a lap to 1 d.p.", "a": "401.1 m"},
       {"q": "Lanes are 1.25 m wide. How much longer is a lap one lane further out? Give your answer to 1 d.p.", "a": "7.9 m"}],
     "red": [
       {"q": "A lap is 400 m and the bends have diameter 70 m. How long is each straight, to 1 d.p.?", "a": "90.0 m"},
       {"q": "Lanes are 1.2 m wide. How far ahead of lane 1 should lane 4 start? Give your answer to 1 d.p.", "a": "22.6 m"},
       {"q": "A lap is 2L + 60π metres. If each straight is made 10 m longer, how much longer is the lap?", "a": "20 m"}]},
    "graph": {"tier": "green", **ACT1}},
   "hinge": {"q": "Lanes are 1 m wide. A lap in lane 3 is longer than a lap in lane 1 by…", "opts": ["4π m", "2π m", "2 m", "π m"], "ans": "A", "fs": "26",
    "why": ["✓ Two lanes out: d grows by 4 m", "That's one lane", "The bends grow by π × the extra diameter", "Grew d by 1 m"], "notes": "2π per lane."}},
  {"short": "Areas", "title": "Running tracks: areas", "los": "Objective 2", "sectionAnim": "trackarea",
   "concept": {"title": "A rectangle plus one circle",
    "points": ["The area inside a track is a rectangle (straight × diameter) plus the two semicircular ends: one whole circle.",
               "A lane's area is two thin rectangles (2 × straight × lane width) plus its curved parts, which make a ring: πR² − πr².",
               "Choose the efficient route: put the two ends together into one circle (or one ring) before you calculate."],
    "key": "Area inside = L × d + π × r²",
    "graph": stadium(100, 60),
    "notes": "Two semicircles = one circle, for area as well as for length."},
   "pairs": [
    {"change": "the area inside.",
     "method": {"title": "Area inside a track", "steps": [["The rectangle in the middle.", "100 × 60 = 6000"], ["The two ends make one circle, radius 30.", "π × 30² = 2827.43…"], ["Add, then round.", "8827.4 m²"]]},
     "ido": {"q": "A track has straights of 100 m and bends of diameter 60 m. Find the area inside it to 1 d.p.", "steps": ["100 × 60 = 6000", "π × 30² = 2827.43…", "8827.4 m²"], "graph": stadium(100, 60)},
     "wedo": {"q": "A track has straights of 80 m and bends of diameter 70 m. Find the area inside it to 1 d.p.", "steps": ["80 × 70 = 5600", "π × 35² = 3848.45…", "9448.5 m²"], "graph": stadium(80, 70)}},
    {"change": "the area of a lane.",
     "method": {"title": "Area of a lane", "steps": [["The two straight parts of the lane.", "2 × 100 × 1 = 200"], ["The two curved parts make a ring.", "π × 31² − π × 30² = 61π = 191.63…"], ["Add, then round.", "391.6 m²"]]},
     "ido": {"q": "A lane 1 m wide runs round a track with straights of 100 m and bends of radius 30 m. Find the area of the lane to 1 d.p.", "steps": ["2 × 100 × 1 = 200", "π × 31² − π × 30² = 61π = 191.63…", "391.6 m²"], "graph": stadium(100, 60, lanes=1, w=1, shade="lane1", lab_w=True)},
     "wedo": {"q": "A lane 1.2 m wide runs round a track with straights of 80 m and bends of radius 35 m. Find the area of the lane to 1 d.p.", "steps": ["2 × 80 × 1.2 = 192", "π × 36.2² − π × 35² = 85.44π = 268.41…", "460.4 m²"], "graph": stadium(80, 70, lanes=1, w=1.2, shade="lane1", lab_w=True)}},
    {"change": "working from the lap.",
     "method": {"title": "From the lap to the area", "steps": [["Find the straight: take the circle off the lap, then halve.", "(400 − 60π) ÷ 2 = 105.75… m"], ["The rectangle.", "105.75… × 60 = 6345.13…"], ["Add the circle, then round.", "+ π × 30² = 9173 m²"]]},
     "ido": {"q": "A track has a lap of 400 m and bends of diameter 60 m. Find the area inside it to the nearest m².", "steps": ["(400 − 60π) ÷ 2 = 105.75… m", "105.75… × 60 = 6345.13…", "+ π × 30² = 9173 m²"]},
     "wedo": {"q": "A track has a lap of 400 m and bends of diameter 70 m. Find the area inside it to the nearest m².", "steps": ["(400 − 70π) ÷ 2 = 90.04… m", "90.04… × 70 = 6303.09…", "+ π × 35² = 10 152 m²"]}}],
   "cloze": {"text": "The two ends of a track make one whole {circle}. Area inside = straight × {diameter} + π × r². A lane's area = two thin rectangles + a {ring}. Put the ends together {first}: it's quicker.",
             "extra": ["square", "radius", "last"]},
   "mcqs": [
    {"q": "A track has straights of 100 m and bends of radius 30 m. The area inside it is…", "opts": ["6000 + 900π m²", "3000 + 900π m²", "6000 + 1800π m²", "6000 + 60π m²"], "ans": "A",
     "why": ["✓ 100 × 60 + π × 30²", "Used the radius as the width", "Two whole circles", "Used the circumference, not the area"], "notes": ""},
    {"q": "A lane 1 m wide has inner radius 30 m at the bends. Its curved parts have area…", "opts": ["61π m²", "π m²", "2π m²", "31π m²"], "ans": "A",
     "why": ["✓ π × 31² − π × 30²", "π × 1²: subtracted the radii first", "That's the extra lap length, not an area", "Forgot to square"], "notes": "Whole − hole."}],
   "miscons": [
    {"who": "Ben", "task": "Find the area inside a track with straights of 100 m and bends of diameter 60 m, to 1 d.p.",
     "lines": ["rectangle: 100 × 60 = 6000", "ends: 2 × π × 30² = 5654.9", "area: 11654.9 m²"], "wrong": 1,
     "why": "Each end is a semicircle, so the two ends make ONE circle: π × 30² = 2827.4 m². Area = 8827.4 m².",
     "fix": ["rectangle: 100 × 60 = 6000", "ends: π × 30² = 2827.4", "area: 8827.4 m²"],
     "graph": stadium(100, 60), "notes": "Same mistake as with the lap: two semicircles, not two circles."}],
   "activity": {"title": "Areas of tracks", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Find the area of the rectangle in the middle.", "a": "5400 m²"},
       {"q": "Use the diagram. Find the area of the two ends together to 1 d.p.", "a": "2827.4 m²"},
       {"q": "Use the diagram. Find the total area inside the track to 1 d.p.", "a": "8227.4 m²"}],
     "yellow": [
       {"q": "A track has straights of 85 m and bends of diameter 72 m. Find the area inside it to 1 d.p.", "a": "10 191.5 m²"},
       {"q": "A lane 1 m wide runs round a track with straights of 100 m and bends of radius 36 m. Find the area of the lane to 1 d.p.", "a": "429.3 m²"},
       {"q": "Find the area of the ring between circles of radius 40 m and 38 m, to 1 d.p.", "a": "490.1 m²"}],
     "red": [
       {"q": "A track has a lap of 400 m and bends of diameter 64 m. Find the area inside it to the nearest m².", "a": "9583 m²"},
       {"q": "Turf costs £3 per m². Find the cost of turfing the inside of a track with straights of 80 m and bends of radius 30 m, to the nearest pound.", "a": "£22 882"},
       {"q": "A track has straights of 100 m. Its bends grow from diameter 60 m to 64 m. By how much does the area inside grow, to 1 d.p.?", "a": "789.6 m²"}]},
    "graph": {"tier": "green", **ACT2}},
   "problem": {"title": "The athletics track",
    "context": "On a real track, lane 1's inside edge has straights of 84.4 m and bends of radius 36.5 m. Each lane is 1.22 m wide.",
    "question": "(a) Find the length of lane 1's inside edge, to 1 d.p. (b) How far ahead of lane 1 should lane 2 start, to 2 d.p.? (c) Find the area of lane 1, to the nearest m².",
    "think": ["The bends have diameter 2 × 36.5 = 73 m.", "Lane 2's bends are 2 × 1.22 m wider across.", "Two rectangles 84.4 m by 1.22 m, plus a ring between radius 36.5 m and 37.72 m."],
    "graph": stadium(84.4, 73, lanes=2, w=1.22, shade="lane1", lab_w=True),
    "answer": ["(a) 2 × 84.4 + π × 73 = 168.8 + 229.34 = 398.1 m.", "(b) π × 2 × 1.22 = 7.67 m.", "(c) 2 × 84.4 × 1.22 + π × (37.72² − 36.5²) = 205.94 + 284.47 = 490 m²."],
    "notes": "Real tracks measure the lap 30 cm in from the line, which makes it 400 m."},
   "hinge": {"q": "The area inside a track with straights of 50 m and bends of radius 20 m is…", "opts": ["2000 + 400π m²", "1000 + 400π m²", "2000 + 800π m²", "2000 + 40π m²"], "ans": "A", "fs": "26",
    "why": ["✓ 50 × 40 + π × 20²", "Used the radius as the width", "Two whole circles", "Used the circumference"], "notes": "Rectangle + one circle."}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the diagram. Find the length of a lap to 1 d.p.", "245.7 m",
        ["Straights: 2 × 60 = 120", "Bends: π × 40 = 125.66…", "245.7 m"],
        tw("Use the diagram. Find the length of a lap to 1 d.p.", "297.1 m", ["Straights: 140", "Bends: π × 50 = 157.07…", "297.1 m"], stadium(70, 50)),
        stadium(60, 40)),
   item("LO2", "A track has straights of 60 m and bends of diameter 40 m. Find the area inside it to 1 d.p.", "3656.6 m²",
        ["Rectangle: 60 × 40 = 2400", "Circle: π × 20² = 1256.63…", "3656.6 m²"],
        tw("A track has straights of 70 m and bends of diameter 50 m. Find the area inside it to 1 d.p.", "5463.5 m²", ["Rectangle: 3500", "Circle: π × 25² = 1963.49…", "5463.5 m²"])),
   item("LO1", "Lanes are 1 m wide. How much longer is a lap in lane 2 than in lane 1, to 1 d.p.?", "6.3 m",
        ["d grows by 2 m", "π × 2", "6.3 m"],
        tw("Lanes are 2 m wide. How much longer is a lap in lane 2 than in lane 1, to 1 d.p.?", "12.6 m", ["d grows by 4 m", "π × 4", "12.6 m"])),
   item("LO2", "Find the area of the ring between circles of radius 21 m and 20 m, to 1 d.p.", "128.8 m²",
        ["π × 21² = 441π", "π × 20² = 400π", "41π = 128.8 m²"],
        tw("Find the area of the ring between circles of radius 31 m and 30 m, to 1 d.p.", "191.6 m²", ["961π", "900π", "61π = 191.6 m²"])),
   item("LO1", "Explain why the two bends of a track together make a whole circle.", "Each bend is a semicircle with the same diameter, and two halves make a whole.",
        ["Each bend is a semicircle", "Both have the same diameter", "½ + ½ = 1 whole circle"],
        tw("Explain why a lap is 2L + πd.", "There are two straights of length L, and the two semicircular bends make one circle with circumference πd.", ["Two straights: 2L", "Two bends = one circle", "Its circumference is πd"]))],
  "silver": [
   item("LO1", "A lap is 400 m and the bends have diameter 72 m. Find the length of each straight to 1 d.p.", "86.9 m",
        ["The bends: π × 72 = 226.19…", "Two straights: 400 − 226.19… = 173.80…", "Each: 86.9 m"],
        tw("A lap is 400 m and the bends have diameter 66 m. Find the length of each straight to 1 d.p.", "96.3 m", ["Bends: π × 66 = 207.34…", "400 − 207.34… = 192.65…", "96.3 m"])),
   item("LO1", "Lanes are 1.22 m wide. How far ahead of lane 1 should lane 5 start, to 1 d.p.?", "30.7 m",
        ["4 lanes out: d grows by 8 × 1.22 = 9.76 m", "π × 9.76 = 30.66…", "30.7 m"],
        tw("Lanes are 1.22 m wide. How far ahead of lane 1 should lane 3 start, to 1 d.p.?", "15.3 m", ["d grows by 4 × 1.22 = 4.88 m", "π × 4.88 = 15.33…", "15.3 m"])),
   item("LO2", "Use the diagram: a lane 2 m wide round a track with straights of 80 m and bends of radius 30 m. Find the area of the lane to 1 d.p.", "709.6 m²",
        ["Straight parts: 2 × 80 × 2 = 320", "Ring: π × 32² − π × 30² = 124π = 389.55…", "709.6 m²"],
        tw("Use the diagram: a lane 1 m wide round a track with straights of 90 m and bends of radius 35 m. Find the area of the lane to 1 d.p.", "403.1 m²", ["2 × 90 × 1 = 180", "π × 36² − π × 35² = 71π = 223.05…", "403.1 m²"],
           stadium(90, 70, lanes=1, w=1, shade="lane1", lab_w=True)),
        stadium(80, 60, lanes=1, w=2, shade="lane1", lab_w=True)),
   item("LO2", "A track has straights of 100 m and a lap of 400 m. Find the area inside it to the nearest m².", "9549 m²",
        ["πd = 400 − 200, so d = 200 ÷ π = 63.66… m", "Rectangle: 100 × 63.66… = 6366.19…", "Circle: π × 31.83…² = 3183.09…; total 9549 m²"],
        tw("A track has straights of 90 m and a lap of 400 m. Find the area inside it to the nearest m².", "10 154 m²", ["d = 220 ÷ π = 70.02… m", "Rectangle: 6302.53…", "Circle: 3851.49…; total 10 154 m²"])),
   item("LO1", "Lanes are w m wide. Show that a lap in lane 2 is 2πw longer than in lane 1.", "Lane 2's bends have diameter d + 2w, so they're π(d + 2w) = πd + 2πw: 2πw longer. The straights are the same.",
        ["The straights don't change", "Bends: π(d + 2w) = πd + 2πw", "So 2πw longer"],
        tw("Lanes are w m wide. Write an expression for how much further lane 4 runs than lane 1.", "6πw", ["3 lanes out", "d grows by 6w", "π × 6w = 6πw"]))],
  "gold": [
   item("LO2", "Turf costs £4.50 per m². Find the cost of turfing the inside of a track with straights of 85 m and bends of radius 36 m, to the nearest pound.", "£45 862",
        ["Area: 85 × 72 + π × 36² = 10 191.50…", "× £4.50", "£45 862"],
        tw("Turf costs £3.20 per m². Find the cost of turfing the inside of a track with straights of 80 m and bends of radius 35 m, to the nearest pound.", "£30 235", ["Area: 80 × 70 + π × 35² = 9448.45…", "× £3.20", "£30 235"])),
   item("LO1", "Track A and track B both have 400 m laps. A's bends have diameter 60 m and B's 70 m. Which has longer straights, and by how much, to 1 d.p.?", "A, by 15.7 m",
        ["A: (400 − 60π) ÷ 2", "B: (400 − 70π) ÷ 2", "Difference: 10π ÷ 2 = 5π = 15.7 m, A longer"],
        tw("Track A and track B both have 400 m laps. A's bends have diameter 64 m and B's 72 m. Which has longer straights, and by how much, to 1 d.p.?", "A, by 12.6 m", ["Difference in bends: 8π", "Shared by two straights: 4π", "A longer by 12.6 m"])),
   item("LO2", "A lane 1 m wide has inner radius r at the bends. Show that the area of its curved parts is π(2r + 1).", "π(r + 1)² − πr² = π(r² + 2r + 1 − r²) = π(2r + 1).",
        ["Ring: π(r + 1)² − πr²", "(r + 1)² = r² + 2r + 1", "= π(2r + 1)"],
        tw("A lane w m wide has inner radius r at the bends. Show that the area of its curved parts is π(2rw + w²).", "π(r + w)² − πr² = π(2rw + w²).", ["Ring: π(r + w)² − πr²", "(r + w)² = r² + 2rw + w²", "= π(2rw + w²)"])),
   item("LO1", "A runner does 3 laps of a track with straights of 90 m and bends of diameter 60 m. How far does she run, to the nearest metre?", "1105 m",
        ["One lap: 180 + 60π", "Three laps: 540 + 180π", "1105 m"],
        tw("A runner does 5 laps of a track with straights of 85 m and bends of diameter 70 m. How far does he run, to the nearest metre?", "1950 m", ["One lap: 170 + 70π", "Five laps: 850 + 350π", "1950 m"])),
   item("LO2", "Use the diagram: 4 lanes, each 1 m wide, round a track with straights of 80 m and bends of radius 30 m. Find the area of all four lanes to the nearest m².", "1444 m²",
        ["Straight parts: 2 × 80 × 4 = 640", "Ring: π × 34² − π × 30² = 256π = 804.24…", "1444 m²"],
        tw("Use the diagram: 3 lanes, each 1 m wide, round a track with straights of 90 m and bends of radius 35 m. Find the area of all three lanes to the nearest m².", "1228 m²",
           ["2 × 90 × 3 = 540", "π × 38² − π × 35² = 219π = 688.00…", "1228 m²"], stadium(90, 70, lanes=3, w=1, shade="lanes", lab_w=True)),
        stadium(80, 60, lanes=4, w=1, shade="lanes", lab_w=True))]},
 "exitWritten": True,
 "exitA": [{"q": "A track has straights of 90 m and bends of diameter 70 m. Find the length of a lap to 1 d.p.", "a": "399.9 m"},
           {"q": "Find the area inside the same track to 1 d.p.", "a": "10 148.5 m²"}],
 "exitB": [{"q": "Lanes are 1 m wide. How much longer is a lap in lane 3 than in lane 1? Give your answer in terms of π.", "a": "4π m"},
           {"q": "Find the area inside a track with straights of 50 m and bends of radius 20 m, in terms of π.", "a": "2000 + 400π m²"}],
 "plenary": {"q": "Why do runners in the outer lanes start further forward?",
   "follow": "Next unit: volume and surface area of prisms.",
   "graph": stadium(100, 60, lanes=3, w=1, shade="none", lab_w=True),
   "notes": "Their bends are wider, so each lap is 2π × lane width longer. The straights are the same for everyone."},
}
save(Ld, "u13-l8")
