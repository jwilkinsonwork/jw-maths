# Builds u8-l7.json: Year 8 Unit 8 Lesson 7, Inverse proportion (1)
import sys; sys.path.insert(0, "/home/claude/web/u8lib")
from common import *
from kw import KW

def hyp(k, x0, x1, n=24):
    xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]
    return [[round(x, 3), round(k / x, 3)] for x in xs]
CUR = {"pts": hyp(12, 1, 12), "color": "accent3"}
INV = rl([0, 12, 1], [0, 12, 1], "x", "y", curves=[CUR], dots=[D(2, 6, "(2, 6)", dx=1.6), D(3, 4, "(3, 4)", dx=1.6), D(4, 3, "(4, 3)", dx=1.6, dy=0.8)], xl=2, yl=2)
DIR = rl([0, 12, 1], [0, 12, 1], "x", "y", lines=[L([(0, 0), (4, 12)], "accent1")], dots=[D(2, 6, "(2, 6)", dx=-1.8)], xl=2, yl=2)
BOTH = rl([0, 12, 1], [0, 12, 1], "x", "y", lines=[L([(0, 0), (4, 12)], "accent1", "direct", 3.2, 11.4)], curves=[CUR], marks=[{"x": 9.6, "y": 2.6, "t": "inverse"}], xl=2, yl=2)
PROD = pt(["x", "y"], [[1, 24], [2, 12], [3, 8], [4, 6]], down=[(0, 1, "× 2"), (1, 3, "× 2")])
T1 = pt(["x", "y"], [[1, 12], [2, "?"], [3, 4], [4, "?"], [6, "?"], [12, 1]])

Ld = {
 "id": "U8-L7", "unit": "Year 8 · Direct and inverse proportion", "title": "Inverse proportion (1)",
 "objectives": [
  {"n": "1", "short": "Constant product", "head": "Use a constant product",
   "text": "I can recognise inverse proportion because x × y stays the same, and use the product to find missing values.",
   "pos": "Understand that in inverse proportion the product of the two variables is constant", "cycle": "Part 1"},
  {"n": "2", "short": "Direct or inverse", "head": "Compare direct and inverse",
   "text": "I can tell direct and inverse proportion apart from a table or a graph, and find missing values for each.",
   "pos": "Compare and contrast direct and inverse proportion", "cycle": "Part 2"}],
 "timing": TIMING("use a constant product", "compare direct and inverse"), "pace": PACE,
 "resources": "Exit ticket B slips. Optional: 24 multilink cubes per pair, to build rectangles of area 24.",
 "prereq": [
  {"title": "Factor pairs", "remind": "Two numbers that multiply to make it.", "eg": "24: 1 × 24, 2 × 12, 3 × 8, 4 × 6"},
  {"title": "Area of a rectangle", "remind": "Width × length.", "eg": "3 × 8 = 24 cm²"},
  {"title": "Direct proportion", "remind": "y ÷ x stays the same.", "eg": "2 → 6, 4 → 12"}],
 "explore": {"title": "same product",
  "intro": "Choose a product, then move x. y changes so that x × y always makes the product. Watch the table and the graph.",
  "prompts": ["Double x. What happens to y?",
              "Make x 3 times bigger. What happens to y?",
              "Can y ever be 0? Can x?",
              "How is the graph different from a direct proportion line?"]},
 "keywords": [KW["inversely proportional"], KW["product"], KW["directly proportional"], KW["reciprocal"]],
 "doNow": [
  {"tag": "YESTERDAY · U8 L6 Non-integer constants and reciprocals", "q": "What is the reciprocal of 0.4?", "a": "2.5"},
  {"tag": "LAST WEEK · U8 L3 Direct proportion in the Cartesian plane", "q": "A direct proportion graph goes through (4, 10). What is y when x = 6?", "a": "15"},
  {"tag": "LAST MONTH · U6 L3 Sharing in a ratio", "q": "Share £40 in the ratio 3 : 5. How much is the larger share?", "a": "£25"},
  {"tag": "LAST YEAR · Y7 U8 L7 Internal angles in quadrilaterals", "q": "Three angles of a quadrilateral are 90°, 80° and 110°. Find the fourth angle.", "a": "80°"}],
 "work": {"dn1": True, "dn2": True},
 "cycles": [
  {"short": "Constant product", "title": "Use a constant product", "los": "Objective 1", "sectionAnim": "product",
   "concept": {"title": "One up, one down, same product",
    "points": ["In inverse proportion, x × y is always the same number.",
               "Rectangles with area 24: 1 × 24, 2 × 12, 3 × 8, 4 × 6.",
               "When x is multiplied by a number, y is divided by the same number."],
    "key": "x × y stays the same.",
    "graph": PROD,
    "notes": "Ask: x goes from 2 to 4. What do you do to y? Why not take something off?"},
   "pairs": [
    {"change": "an area of 36.",
     "method": {"title": "Use the product", "steps": [["Multiply a known pair.", "3 × 8 = 24"], ["Divide the product by the new value.", "24 ÷ 6"], ["Answer.", "4"]]},
     "ido": {"q": "A rectangle has area 24 cm². When its width is 3 cm, its length is 8 cm. Find the length when the width is 6 cm.", "steps": ["3 × 8 = 24", "24 ÷ 6", "4 cm"], "graph": pt(["Width (cm)", "Length (cm)"], [[3, 8], [6, "?"]])},
     "wedo": {"q": "A rectangle has area 36 cm². When its width is 4 cm, its length is 9 cm. Find the length when the width is 12 cm.", "steps": ["4 × 9 = 36", "36 ÷ 12", "3 cm"], "graph": pt(["Width (cm)", "Length (cm)"], [[4, 9], [12, "?"]])}},
    {"change": "a product of 30.",
     "method": {"title": "Check a table", "steps": [["Multiply each pair.", "2 × 20, 4 × 10, 8 × 5"], ["Are they all the same?", "40, 40, 40"], ["Conclude.", "inverse proportion: x × y = 40"]]},
     "ido": {"q": "x is 2, 4 and 8. y is 20, 10 and 5. Is the product constant? What is it?", "steps": ["2 × 20, 4 × 10, 8 × 5", "all 40", "x × y = 40"], "graph": pt(["x", "y"], [[2, 20], [4, 10], [8, 5]])},
     "wedo": {"q": "x is 1, 3 and 6. y is 30, 10 and 5. Is the product constant? What is it?", "steps": ["1 × 30, 3 × 10, 6 × 5", "all 30", "x × y = 30"], "graph": pt(["x", "y"], [[1, 30], [3, 10], [6, 5]])}},
    {"change": "x × 3 instead of x × 2.",
     "method": {"title": "Multiply one, divide the other", "steps": [["Scale factor for x.", "2 → 6 is × 3"], ["Do the opposite to y.", "18 ÷ 3"], ["Answer.", "y = 6"]]},
     "ido": {"q": "x = 2 goes with y = 18, and x and y are in inverse proportion. Find y when x = 6.", "steps": ["x × 3", "y ÷ 3", "y = 6"], "graph": pt(["x", "y"], [[2, 18], [6, "?"]], down=[(0, 1, "× 3")])},
     "wedo": {"q": "x = 4 goes with y = 15, and x and y are in inverse proportion. Find y when x = 12.", "steps": ["x × 3", "y ÷ 3", "y = 5"], "graph": pt(["x", "y"], [[4, 15], [12, "?"]], down=[(0, 1, "× 3")])}}],
   "cloze": {"text": "In inverse proportion, the {product} x × y stays the same. When x is multiplied by 2, y is {divided} by 2. As one value goes up, the other goes {down}. To find a missing value, divide the {product} by the value you know.",
             "extra": ["sum", "up", "added"]},
   "mcqs": [
    {"q": "x × y = 30. x = 5. What is y?", "opts": ["6", "25", "150", "35"], "ans": "A",
     "why": ["✓ 30 ÷ 5", "That's 30 − 5", "That's 30 × 5", "That's 30 + 5"], "notes": "B: subtracting."},
    {"q": "x = 2 goes with y = 12, in inverse proportion. What is y when x = 6?", "opts": ["4", "36", "16", "8"], "ans": "A",
     "why": ["✓ 24 ÷ 6", "That's direct proportion", "Added 4", "Took off 4"], "notes": "B: treating it as direct."}],
   "miscons": [
    {"who": "Kai", "task": "x = 2 goes with y = 12, in inverse proportion. Find y when x = 6.",
     "lines": ["x × 3, so y × 3", "12 × 3 = 36", "y = 36"], "wrong": 0,
     "why": "That is direct proportion. In inverse proportion, when x is multiplied by 3, y is divided by 3. Check: 2 × 12 = 24, but 6 × 36 = 216.",
     "fix": ["x × 3, so y ÷ 3", "12 ÷ 3 = 4", "y = 4"],
     "notes": "Ask: is x × y still the same?"}],
   "activity": {"title": "Use a constant product", "mins": 7,
    "tiers": {"green": [
       {"q": "x × y = 24. Find y when x = 6.", "a": "4"},
       {"q": "A rectangle has area 36 cm². Its width is 4 cm. Find its length.", "a": "9 cm"},
       {"q": "Look at the table. x and y are in inverse proportion. Find x × y, then the missing y.", "a": "24; 3"}],
     "yellow": [
       {"q": "x = 3 goes with y = 20, in inverse proportion. Find y when x = 5 and when x = 12.", "a": "12; 5"},
       {"q": "x is 2, 4 and 8. y is 20, 10 and 5. Find the product. Find y when x = 10.", "a": "40; 4"},
       {"q": "x and y are in inverse proportion, and x is multiplied by 3. What happens to y: × 3, ÷ 3, + 3 or − 3? When x = 2, y = 18. Find y when x = 6.", "a": "÷ 3; 6"}],
     "red": [
       {"q": "x = 2.5 goes with y = 8, in inverse proportion. Find y when x = 4. Find x when y = 2.5.", "a": "5; 8"},
       {"q": "A rectangle has area 48 cm² and width 4 cm. The width doubles but the area stays the same. What is the new length?", "a": "6 cm"},
       {"q": "x = 4 goes with y = 15, in inverse proportion. Find y when x = 6. Find x when y = 3.", "a": "10; 20"}]},
    "graph": {"tier": "green", **pt(["x", "y"], [[2, 12], [8, "?"]])}},
   "hinge": {"q": "x × y = 36. x = 9. What is y?", "opts": ["4", "27", "45", "324"], "ans": "A", "fs": "28",
    "why": ["✓ 36 ÷ 9", "Subtracted", "Added", "Multiplied"], "notes": "B: subtracting."}},
  {"short": "Direct or inverse", "title": "Compare direct and inverse", "los": "Objective 2", "sectionAnim": "compare",
   "concept": {"title": "Same quotient or same product?",
    "points": ["Direct: y ÷ x stays the same. Both go up together. The graph is a straight line through (0, 0).",
               "Inverse: x × y stays the same. One goes up as the other goes down. The graph is a curve that gets closer to the axes but never touches them.",
               "Check: divide or multiply each pair. If neither stays the same, it is neither."],
    "key": "Direct: same y ÷ x. Inverse: same x × y.",
    "graph": BOTH,
    "notes": "Ask: a line going down: is that inverse proportion? (Not always: test the products.)"},
   "pairs": [
    {"change": "a different table.",
     "method": {"title": "Decide from a table", "steps": [["Divide each pair.", "6 ÷ 2, 12 ÷ 4, 18 ÷ 6"], ["Multiply each pair.", "12, 48, 108"], ["Which stays the same?", "y ÷ x = 3: direct"]]},
     "ido": {"q": "x is 2, 4 and 6. y is 6, 12 and 18. Direct or inverse?", "steps": ["y ÷ x = 3 each time", "products change", "direct"], "graph": pt(["x", "y"], [[2, 6], [4, 12], [6, 18]])},
     "wedo": {"q": "x is 2, 4 and 6. y is 12, 6 and 4. Direct or inverse?", "steps": ["y ÷ x changes", "x × y = 24 each time", "inverse"], "graph": pt(["x", "y"], [[2, 12], [4, 6], [6, 4]])}},
    {"change": "x = 5 and y = 6.",
     "method": {"title": "Both ways", "steps": [["Direct: use y ÷ x.", "12 ÷ 4 = 3, 6 × 3 = 18"], ["Inverse: use x × y.", "4 × 12 = 48, 48 ÷ 6 = 8"], ["Compare.", "direct goes up, inverse goes down"]]},
     "ido": {"q": "x = 4 goes with y = 12. Find y when x = 6 if the proportion is (a) direct (b) inverse.", "steps": ["(a) 18", "(b) 8", "18 > 12 > 8"], "graph": pt(["x", "y"], [[4, 12], [6, "?"]], down=[(0, 1, "× 1.5")])},
     "wedo": {"q": "x = 5 goes with y = 6. Find y when x = 10 if the proportion is (a) direct (b) inverse.", "steps": ["(a) 12", "(b) 3", "12 > 6 > 3"], "graph": pt(["x", "y"], [[5, 6], [10, "?"]], down=[(0, 1, "× 2")])}},
    {"change": "a straight line.",
     "method": {"title": "Decide from a graph", "steps": [["Look at the shape.", "a curve"], ["Check points.", "2 × 6 = 12, 3 × 4 = 12, 4 × 3 = 12"], ["Conclude.", "inverse: x × y = 12"]]},
     "ido": {"q": "Is this graph direct or inverse proportion? Check with the points.", "steps": ["a curve", "products all 12", "inverse"], "graph": INV},
     "wedo": {"q": "Is this graph direct or inverse proportion? Check with the point.", "steps": ["straight, through (0, 0)", "6 ÷ 2 = 3", "direct: y = 3x"], "graph": DIR}}],
   "cloze": {"text": "In direct proportion, y ÷ x stays the same and the graph is a straight line through the {origin}. In inverse proportion, x × y stays the same and the graph is a {curve}. A straight line going down is {not} inverse proportion. If neither stays the same, the relationship is {neither}.",
             "extra": ["always", "circle", "both"]},
   "mcqs": [
    {"q": "Which table shows inverse proportion?", "opts": ["x: 1, 2, 4 and y: 8, 4, 2", "x: 1, 2, 4 and y: 3, 6, 12", "x: 1, 2, 4 and y: 8, 6, 4", "x: 1, 2, 3 and y: 6, 5, 4"], "ans": "A",
     "why": ["✓ x × y = 8 each time", "That's direct: y ÷ x = 3", "Goes down but products change", "Goes down but products change"], "notes": "C and D: going down isn't enough."},
    {"q": "Which graph shape shows inverse proportion?", "opts": ["A curve that gets closer to the axes", "A straight line through (0, 0)", "A straight line going down", "A horizontal line"], "ans": "A",
     "why": ["✓", "That's direct", "Not constant product", "y doesn't change"], "notes": "C: the most common wrong answer."}],
   "miscons": [
    {"who": "Ella", "task": "x is 1, 2, 3 and 4. y is 10, 8, 6 and 4. Direct, inverse or neither?",
     "lines": ["y goes down as x goes up", "so it is inverse proportion", "x × y = 10"], "wrong": 1,
     "why": "Going down isn't enough. The products are 10, 16, 18 and 16, which are not the same, so it is not inverse proportion. y ÷ x isn't constant either.",
     "fix": ["y goes down as x goes up", "products: 10, 16, 18, 16", "neither"],
     "notes": "Ask: multiply each pair. Are they the same?"}],
   "activity": {"title": "Compare direct and inverse", "mins": 7,
    "tiers": {"green": [
       {"q": "x is 2, 4 and 6. y is 6, 12 and 18. Direct or inverse? What is y ÷ x?", "a": "Direct; 3"},
       {"q": "x is 2, 4 and 6. y is 12, 6 and 4. Direct or inverse? What is x × y?", "a": "Inverse; 24"},
       {"q": "Look at the graph. Is it direct or inverse proportion? What is x × y?", "a": "Inverse; 12"}],
     "yellow": [
       {"q": "x = 4 goes with y = 12. Find y when x = 6 if it is direct, and if it is inverse.", "a": "18; 8"},
       {"q": "x is 3, 6 and 9. y is 12, 6 and 4. Direct or inverse? Find y when x = 18.", "a": "Inverse; 2"},
       {"q": "When x doubles, y doubles. Direct or inverse? x = 5 goes with y = 7. Find y when x = 20.", "a": "Direct; 28"}],
     "red": [
       {"q": "x = 8 goes with y = 3. Find y when x = 12 if it is inverse, and if it is direct.", "a": "2; 4.5"},
       {"q": "x is 1, 2 and 3. y is 12, 6 and 3. Direct, inverse or neither? Find x × y for the last pair.", "a": "Neither; 9"},
       {"q": "x × y = 20. Find y when x = 40. Can y ever be 0?", "a": "0.5; No"}]},
    "graph": {"tier": "green", **INV}},
   "problem": {"title": "The pen",
    "context": "A farmer wants a rectangular pen with an area of 36 m². Both sides must be a whole number of metres. A 4 m by 9 m pen is the same as a 9 m by 4 m pen.",
    "question": "(a) How many different pens can she make? (b) What is the shortest length of fence she can use?",
    "think": ["What do the width and length multiply to?", "List the factor pairs of 36.", "Fence = perimeter."],
    "graph": pt(["Width (m)", "Length (m)", "Fence (m)"], [[1, 36, 74], [2, "?", "?"], [3, "?", "?"], ["?", "?", "?"]]),
    "answer": ["(a) 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6: 5 pens.", "(b) 6 m by 6 m: 24 m of fence."],
    "notes": "Ask: as the width goes up, what happens to the length? To the fence?"},
   "hinge": {"q": "x = 3 goes with y = 10, in inverse proportion. What is y when x = 6?", "opts": ["5", "20", "13", "7"], "ans": "A", "fs": "28",
    "why": ["✓ 30 ÷ 6", "Direct", "Added 3", "Took off 3"], "notes": "B: direct thinking."}}],
 "tiered": {
  "bronze": [["LO1", "Table 1: what is x × y?", "12"],
             ["LO1", "Table 1: find y when x = 2.", "6"],
             ["LO1", "Table 1: find y when x = 6.", "2"],
             ["LO2", "x is 2, 4 and 8. y is 3, 6 and 12. Direct or inverse?", "Direct"],
             ["LO1", "x × y = 40. Find y when x = 8.", "5"]],
  "silver": [["LO1", "Table 1: find y when x = 4.", "3"],
             ["LO2", "x = 6 goes with y = 10. Find y when x = 15 if it is direct, and if it is inverse.", "25; 4"],
             ["LO1", "x = 2.5 goes with y = 8, in inverse proportion. Find y when x = 10.", "2"],
             ["LO2", "Sketch a graph of Table 1. What shape is it?", "A curve"],
             ["LO1", "A rectangle is 6 cm by 8 cm. Another rectangle with the same area is 12 cm wide. How long is it?", "4 cm"]],
  "gold": [["LO1", "Table 1: which x gives y = 5?", "2.4"],
           ["LO2", "x is 1, 2 and 3. y is 6, 4 and 2. Show it is neither direct nor inverse.", "6, 8, 6: products change; y ÷ x changes"],
           ["LO1", "In inverse proportion, x is multiplied by 4. What happens to y? x = 3, y = 20. Find y when x = 12.", "÷ 4; 5"],
           ["LO2", "Explain why an inverse proportion graph never touches the axes.", "x × y can't be the product if x or y is 0"],
           ["LO1", "x × y = 24. How many pairs of whole numbers work? (1 and 24 is a different pair from 24 and 1.)", "8"]]},
 "exitA": [{"q": "x × y = 48. Find y when x = 6.", "a": "8"},
           {"q": "x is 2, 5 and 10. y is 25, 10 and 5. Direct or inverse?", "a": "Inverse"}],
 "exitB": [{"q": "x × y = 60. Find y when x = 12.", "a": "5"},
           {"q": "x is 3, 6 and 9. y is 4, 8 and 12. Direct or inverse?", "a": "Direct"}],
 "plenary": {"q": "Give one way direct and inverse proportion are the same, and two ways they are different.",
   "follow": "Next lesson: inverse proportion in real life, such as workers and time.",
   "graph": BOTH,
   "notes": "Same: one variable determines the other by a constant. Different: quotient vs product; line vs curve; same vs opposite direction."},
}
save(Ld, "u8-l7")
