# Builds u3-l1.json: Year 8 Unit 3 Lesson 1, Describing sets of numbers
import sys; sys.path.insert(0, "/home/claude/web/u3lib")
from common import *
from kw import KW

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
def chk(s, want, lo=-1000, hi=1000): assert ints(s, lo, hi) == list(want), (s, ints(s, lo, hi), want)

# ---------- checks: every answer that depends on a set ----------
chk(btw(0, True, 4, False), [1, 2, 3, 4]); chk(btw(-3, False, 2, True), [-3, -2, -1, 0, 1]); chk(btw(-4, True, 1, True), [-3, -2, -1, 0])
assert len(ints(btw(-2, True, 3, False))) == 5                                        # mcq 2
chk(btw(2, True, 6, True), [3, 4, 5]); assert ints(ge(6), 0, 10)[0] == 6            # green 4, 5
assert len(ints(btw(-3, False, 2, True))) == 5 and max(ints(lt(4.5), -10, 10)) == 4  # yellow 4, 5
assert sum(ints(btw(-2, True, 3, False))) == 5                                        # red 1
assert ints(gt(3), 0, 10) == ints(ge(4), 0, 10)                                       # red 2
assert len([n for n in ints(btw(4, False, 9, True)) if n % 2 == 0]) == 3             # red 3
assert len(ints(btw(-4, False, 2, True))) == 6                                        # red 4
assert len([n for n in ints(gt(-2), -10, 10) if n in ints(le(1), -10, 10)]) == 3     # red 5
# cycle 2
assert len(ints(btw(-4, True, 1, False))) == 5                                        # green 5 (line C)
assert len(ints(btw(-2, True, 2, False))) == 4                                        # yellow 5
assert len([n for n in ints(gt(-1), -10, 10) if n in ints(le(3), -10, 10)]) == 4     # red 1
chk(btw(-3, True, 2, True), [-2, -1, 0, 1])                                          # red 3
chk(btw(2, False, 5, True), [2, 3, 4])                                               # red 4
assert len(ints(btw(120, False, 190, True))) == 70                                    # problem (c)
chk(btw(-1, True, 4, False), [0, 1, 2, 3, 4])                                        # hinge 2: −1 is out
# practice and exit tickets
chk(btw(-1, False, 3, True), [-1, 0, 1, 2]); chk(btw(2, True, 6, False), [3, 4, 5, 6])
chk(btw(-4, True, 1, False), [-3, -2, -1, 0, 1]); chk(btw(3, False, 8, True), [3, 4, 5, 6, 7])
chk(btw(-2, False, 3, True), [-2, -1, 0, 1, 2]); chk(btw(-5, True, 2, False), [-4, -3, -2, -1, 0, 1, 2])
assert len(ints(btw(-10, True, 10, True))) == 19 and len(ints(btw(-6, False, 6, False))) == 13
assert sum(ints(btw(-3, False, 4, True))) == 0 and sum(ints(btw(-5, True, 6, False))) == 11
chk(btw(3, False, 7, True), [3, 4, 5, 6]); chk(btw(-2, True, 3, False), [-1, 0, 1, 2, 3])
chk(btw(-2, True, 3, True), [-1, 0, 1, 2]); chk(btw(4, False, 6, False), [4, 5, 6])
chk(btw(-2, True, 2, False), [-1, 0, 1, 2]); chk(btw(-3, False, 1, True), [-3, -2, -1, 0])
# Do Now
assert 3 * 27 + 3 == 84 and 5 * 5 + 3 == 2 * 5 + 18 and 12 + 7 == 19 and 12 // 3 == 4

SYMS = tbl(["symbol", "it means"], [["<", "is less than"], ["≤", "is less than or equal to"], [">", "is greater than"], ["≥", "is greater than or equal to"]], widths=[7, 19])
LINES3 = inl(-5, 5, ge(-2, label="A"), lt(3, label="B"), btw(-4, True, 1, False, label="C"))

Ld = {
 "id": "U3-L1", "unit": "Year 8 · Forming and solving inequalities", "title": "Describing sets of numbers",
 "objectives": [
  {"n": "1", "short": "Notation", "head": "Inequality notation",
   "text": "I can read and write inequalities in symbols and in words, and list the integers in a set.",
   "pos": "Understand inequalities as ‘sets’ of numbers; understand inequality notation; experience comparing ‘equivalent’ and ‘non-equivalent’ inequalities written as ‘<’ or ‘>’", "cycle": "Part 1"},
  {"n": "2", "short": "Number lines", "head": "Inequalities on a number line",
   "text": "I can show an inequality on a number line, and write the inequality that a number line shows.",
   "pos": "Understand number line representations of ‘sets’ of numbers; be able to interpret and represent inequalities on a number line using conventional notation", "cycle": "Part 2"}],
 "timing": TIMING("inequality notation", "inequalities on a number line"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Ordering negative numbers", "remind": "Further left on a number line is smaller.", "eg": "−5 is smaller than −2"},
  {"title": "Comparing with < and >", "remind": "The open end faces the bigger number.", "eg": "3 < 8 and 8 > 3"},
  {"title": "Numbers between integers", "remind": "Decimals sit between the whole numbers.", "eg": "2.5 is between 2 and 3"}],
 "explore": {"title": "the set tester",
  "intro": "A guided investigation, then free play. Drag the point along the number line and test values. Is each one in the set or not? Test the boundary number too. Once you've tested enough, the set appears on the line.",
  "prompts": ["Is the boundary number itself in the set? How does the circle show it?", "Which way does the set go for ‘greater than’? For ‘less than’?", "Are decimals like 2.5 in the set too?", "How is 3 > x the same as x < 3?"]},
 "keywords": [KW["inequality"], KW["integer"], KW["set"], KW["open circle"], KW["filled circle"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L8 Further forming and solving equations", "q": "Three consecutive numbers add up to 84. Find the smallest.", "a": "27"},
  {"tag": "LAST WEEK · Y8 U2 L5 Equating linear expressions", "q": "Solve 5x + 3 = 2x + 18.", "a": "x = 5"},
  {"tag": "LAST MONTH · Y8 U1 L1 Number grid sequences", "q": "A number grid has 7 columns and starts at 1. Which number is directly below 12?", "a": "19"},
  {"tag": "LAST YEAR · Y7 U3 L5 Factor polygons", "q": "12 dots are equally spaced round a circle. Join every 3rd dot. How many sides does the shape have?", "a": "4"}],
 "cycles": [
  {"short": "Notation", "title": "Inequality notation", "los": "Objective 1", "sectionAnim": "symbols",
   "concept": {"title": "An inequality describes a set",
    "points": ["x > 3 means ‘x is greater than 3’. It describes a set: every number bigger than 3, such as 3.1, 5 and 1000, but not 3 itself.",
               "≥ means ‘greater than or equal to’, so x ≥ 3 includes 3. < and ≤ work the same way for ‘less than’.",
               "3 < x says the same as x > 3. Read it from x: the open end of the symbol always faces the bigger value."],
    "key": "Read it from x: x > 3 means ‘x is greater than 3’",
    "graph": SYMS,
    "notes": "Integers are whole numbers, including negatives and zero. ‘List the integers’ means the whole numbers in the set."},
   "pairs": [
    {"change": "words into symbols.",
     "method": {"title": "Words to symbols", "steps": [["Start with the letter.", "x"], ["Is the number included? ‘At least’ means yes.", "≥"], ["Write the number.", "x ≥ 5"]]},
     "ido": {"q": "Write in symbols: x is at least 5.", "steps": ["‘At least 5’ means 5 or more", "5 is included: ≥", "x ≥ 5"], "graph": SYMS},
     "wedo": {"q": "Write in symbols: x is less than −2.", "steps": ["‘Less than −2’ means smaller than −2", "−2 is not included: <", "x < −2"]}},
    {"change": "the letter on the right.",
     "method": {"title": "Read it from x", "steps": [["Read it as written.", "7 is greater than x"], ["Say it from x.", "x is less than 7"], ["Write it from x.", "x < 7"]]},
     "ido": {"q": "Write 7 > x starting with x.", "steps": ["7 is greater than x", "so x is less than 7", "x < 7"]},
     "wedo": {"q": "Write −1 ≤ x starting with x.", "steps": ["−1 is less than or equal to x", "so x is greater than or equal to −1", "x ≥ −1"]}},
    {"change": "listing the integers in a double inequality.",
     "method": {"title": "List the integers", "steps": [["Check each end: < leaves it out, ≤ keeps it in.", "0 out, 4 in"], ["List the whole numbers in between.", "1, 2, 3"], ["Add the end that's included.", "1, 2, 3, 4"]]},
     "ido": {"q": "List the integers that satisfy 0 < x ≤ 4.", "steps": ["0 < x: 0 is not included", "x ≤ 4: 4 is included", "1, 2, 3, 4"], "graph": inl(-1, 5, btw(0, True, 4, False), dots=[1, 2, 3, 4])},
     "wedo": {"q": "List the integers that satisfy −3 ≤ x < 2.", "steps": ["−3 ≤ x: −3 is included", "x < 2: 2 is not included", "−3, −2, −1, 0, 1"]}}],
   "cloze": {"text": "An {inequality} describes a set of numbers. The symbol ≥ means greater than or {equal} to. Whole numbers, including negatives and zero, are called {integers}.",
             "extra": ["equation", "decimals", "less"]},
   "mcqs": [
    {"q": "Which means ‘x is at most 6’?", "opts": ["x ≤ 6", "x < 6", "x ≥ 6", "x > 6"], "ans": "A",
     "why": ["✓ at most 6: 6 or less", "This leaves 6 out", "This is at least 6", "This is more than 6"], "notes": ""},
    {"q": "How many integers satisfy −2 < x ≤ 3?", "opts": ["5", "6", "4", "3"], "ans": "A",
     "why": ["✓ −1, 0, 1, 2 and 3", "Counted −2 too, but < leaves it out", "Left out 3, but ≤ keeps it in", "Only counted 1, 2, 3"], "notes": ""}],
   "miscons": [
    {"who": "Leo", "task": "List the integers that satisfy −4 < x < 1.",
     "lines": ["−4 < x < 1", "−4, −3, −2, −1, 0, 1", "6 integers"], "wrong": 1,
     "why": "< leaves the end numbers out, so −4 and 1 are not in the set. Only ≤ or ≥ includes the end number.",
     "fix": ["−4 < x < 1", "−3, −2, −1, 0", "4 integers"],
     "graph": inl(-5, 2, btw(-4, True, 1, True)), "notes": "Test the end: is 1 < 1? No, so 1 is not in the set."}],
   "activity": {"title": "Inequality notation", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the table. Write in symbols: x is greater than 4.", "a": "x > 4"},
       {"q": "Write in symbols: x is less than or equal to −3.", "a": "x ≤ −3"},
       {"q": "Is 5 in the set x > 5? (> leaves the number itself out.)", "a": "No"},
       {"q": "What is the smallest integer in the set x ≥ 6?", "a": "6"},
       {"q": "How many integers satisfy 2 < x < 6? List them first.", "a": "3 (they are 3, 4 and 5)"}],
     "yellow": [
       {"q": "Write in symbols: x is at least 8.", "a": "x ≥ 8"},
       {"q": "Write in symbols: x is no more than −1.", "a": "x ≤ −1"},
       {"q": "Write 9 > x starting with x.", "a": "x < 9"},
       {"q": "How many integers satisfy −3 ≤ x < 2?", "a": "5 (they are −3, −2, −1, 0 and 1)"},
       {"q": "What is the largest integer in the set x < 4.5?", "a": "4"}],
     "red": [
       {"q": "x is an integer and −2 < x ≤ 3. Find the sum of all the possible values of x.", "a": "5"},
       {"q": "For integers, x > 3 is the same set as x ≥ □. What number goes in the box?", "a": "4"},
       {"q": "n is an integer and 4 ≤ n < 9. How many values of n are even?", "a": "3 (they are 4, 6 and 8)"},
       {"q": "x is an integer. x is at least −4 and less than 2. How many values can x take?", "a": "6"},
       {"q": "How many integers are in both sets, x > −2 and x ≤ 1?", "a": "3 (they are −1, 0 and 1)"}]},
    "graph": {"tier": "green", **SYMS}},
   "hinge": {"q": "Which is the same set as ‘x is at most 4’?", "opts": ["4 ≥ x", "4 > x", "x ≥ 4", "4 ≤ x"], "ans": "A", "fs": "30",
    "why": ["✓ 4 is greater than or equal to x", "4 > x leaves 4 out", "That's ‘at least 4’", "4 ≤ x means x ≥ 4"], "notes": ""}},
  {"short": "Number lines", "title": "Inequalities on a number line", "los": "Objective 2", "sectionAnim": "lines",
   "concept": {"title": "Show the set on a number line",
    "points": ["A circle marks the end of the set. An open circle means the number is not in the set (< or >). A filled circle means it is (≤ or ≥).",
               "An arrow shows the set carries on for ever: to the right for ‘greater than’, to the left for ‘less than’.",
               "A double inequality, like −1 < x ≤ 3, is a line between two circles."],
    "key": "Open circle for < and >; filled circle for ≤ and ≥",
    "graph": inl(-3, 5, gt(1, label="x > 1"), le(2, label="x ≤ 2"), btw(-1, True, 3, False, label="both")),
    "notes": "Test the end number: is 1 > 1? No, so 1 is not in x > 1. Open circle."},
   "pairs": [
    {"change": "drawing one inequality.",
     "method": {"title": "Draw an inequality", "steps": [["Find the end number and draw its circle.", "−1"], ["Open for < or >; filled for ≤ or ≥.", "> : open"], ["Arrow the way the set goes.", "greater: right"]]},
     "ido": {"q": "Show x > −1 on a number line.", "steps": ["Circle at −1", "> leaves −1 out: open circle", "Greater than: arrow to the right"], "graph": inl(-4, 4, gt(-1))},
     "wedo": {"q": "Show x ≤ 3 on a number line.", "steps": ["Circle at 3", "≤ includes 3: filled circle", "Less than: arrow to the left"], "graph": inl(-1, 6)}},
    {"change": "reading a number line.",
     "method": {"title": "Read a number line", "steps": [["Find the circle.", "at 4"], ["Filled means ≤ or ≥.", "included"], ["Arrow to the left means less than.", "x ≤ 4"]]},
     "ido": {"q": "Write the inequality shown.", "steps": ["Circle at 4", "Filled: 4 is included", "Arrow left: x ≤ 4"], "graph": inl(0, 7, le(4))},
     "wedo": {"q": "Write the inequality shown.", "steps": ["Circle at −2", "Open: −2 is not included", "Arrow right: x > −2"], "graph": inl(-5, 3, gt(-2))}},
    {"change": "a double inequality.",
     "method": {"title": "Draw a double inequality", "steps": [["Find both end numbers.", "−2 and 3"], ["Choose each circle.", "−2 open, 3 filled"], ["Join them with a line.", "no arrows"]]},
     "ido": {"q": "Show −2 < x ≤ 3 on a number line.", "steps": ["Ends: −2 and 3", "< : open at −2; ≤ : filled at 3", "Join them: no arrows"], "graph": inl(-4, 5, btw(-2, True, 3, False))},
     "wedo": {"q": "Show 0 ≤ x < 4 on a number line.", "steps": ["Ends: 0 and 4", "≤ : filled at 0; < : open at 4", "Join them"], "graph": inl(-2, 6)}}],
   "cloze": {"text": "On a number line, an {open} circle means the number is not in the set. A {filled} circle means it is. An {arrow} shows the set carries on for ever.",
             "extra": ["square", "dotted", "equal"]},
   "mcqs": [
    {"q": "To show x ≥ −1, what do you draw at −1?", "opts": ["●, then →", "○, then →", "●, then ←", "○, then ←"], "ans": "A",
     "why": ["✓ ≥ includes −1; greater goes right", "Open leaves −1 out", "Left is less than", "Open and the wrong way"], "notes": ""},
    {"q": "Open circle at 2, filled circle at 6, joined. Which inequality?", "opts": ["2 < x ≤ 6", "2 ≤ x < 6", "2 < x < 6", "2 ≤ x ≤ 6"], "ans": "A",
     "why": ["✓ open: 2 is out; filled: 6 is in", "The circles are the wrong way round", "6 is filled, so it's included", "2 is open, so it's not included"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "Show x < 3 on a number line.",
     "lines": ["x < 3", "filled circle at 3", "arrow to the left"], "wrong": 1,
     "why": "< does not include 3, so the circle must be open. A filled circle is only for ≤ or ≥.",
     "fix": ["x < 3", "open circle at 3", "arrow to the left"],
     "graph": inl(-1, 6, le(3)), "notes": "This is Mia's drawing. Test 3: is 3 < 3? No, so 3 is out: open circle."}],
   "activity": {"title": "Inequalities on a number line", "mins": 7,
    "tiers": {"green": [
       {"q": "x > 1 is shown on a number line. Is the circle at 1 open or filled?", "a": "Open"},
       {"q": "x ≤ 4 is shown on a number line. Does the arrow point left or right?", "a": "Left"},
       {"q": "Use the diagram. Write the inequality shown by line A.", "a": "x ≥ −2"},
       {"q": "Use the diagram. Write the inequality shown by line C.", "a": "−4 < x ≤ 1"},
       {"q": "Use the diagram. How many integers are in the set shown by line C?", "a": "5 (they are −3, −2, −1, 0 and 1)"}],
     "yellow": [
       {"q": "A number line has an open circle at −3 and an arrow to the right. Write the inequality.", "a": "x > −3"},
       {"q": "A number line has a filled circle at 2.5 and an arrow to the left. Write the inequality.", "a": "x ≤ 2.5"},
       {"q": "A number line has a filled circle at −1 and an open circle at 4, joined. Write the inequality.", "a": "−1 ≤ x < 4"},
       {"q": "To show 0 < x ≤ 6, which end gets the filled circle?", "a": "6"},
       {"q": "An open circle at −2 and a filled circle at 2 are joined. How many integers are in the set?", "a": "4 (they are −1, 0, 1 and 2)"}],
     "red": [
       {"q": "Two sets are drawn: x > −1 and x ≤ 3. How many integers are in both sets?", "a": "4 (they are 0, 1, 2 and 3)"},
       {"q": "Ella means to show x ≥ 2, but she draws an open circle. Which number has she left out of the set?", "a": "2"},
       {"q": "A set is drawn with two open circles, joined. Its only integers are −2, −1, 0 and 1. Where are the circles?", "a": "−3 and 2"},
       {"q": "k is an integer. The set k ≤ x < 5 contains exactly 3 integers. Find k.", "a": "2"},
       {"q": "Are x > 4 and x ≥ 5 the same set (a) for any numbers, (b) for integers only?", "a": "(a) No: 4.5 is in x > 4 only. (b) Yes"}]},
    "graph": {"tier": "green", **LINES3}},
   "problem": {"title": "The ride sign",
    "context": "A theme park ride has a sign: ‘You must be at least 120 cm tall and under 190 cm.’ Let h be a rider's height in cm.",
    "question": "(a) Which inequality matches the sign? (b) Can someone exactly 190 cm tall ride? (c) Heights are measured in whole centimetres. How many different heights are allowed?",
    "think": ["‘At least’ includes the number; ‘under’ does not.", "Test 190: is 190 under 190?", "Find the smallest and largest allowed heights, then count the whole numbers from one to the other."],
    "graph": inl(100, 200, btw(120, False, 190, True), step=20, minor=10),
    "answer": ["(a) The sign says 120 ≤ h < 190.", "(b) No: 190 is not under 190, so the circle at 190 is open.", "(c) The heights are 120, 121, …, 189: that's 189 − 120 + 1 = 70 heights."],
    "notes": "Counting the integers from a to b: b − a + 1. 190 − 120 = 70 only works here because 190 itself is left out."},
   "hinge": {"q": "Open circle at −1, filled circle at 4, joined. Which integer is NOT in the set?", "opts": ["−1", "4", "0", "3"], "ans": "A", "fs": "30",
    "why": ["✓ open circle: −1 is left out", "Filled: 4 is in", "0 is between them, so it's in", "3 is between them, so it's in"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Write in symbols: x is greater than or equal to −4.", "x ≥ −4",
        ["‘or equal to’: −4 is included", "greater than or equal to: ≥", "x ≥ −4"],
        tw("Write in symbols: x is less than 6.", "x < 6", ["6 is not included", "less than: <", "x < 6"])),
   item("LO1", "List the integers that satisfy −1 ≤ x < 3.", "−1, 0, 1, 2",
        ["−1 ≤ x: −1 is included", "x < 3: 3 is not included", "−1, 0, 1, 2"],
        tw("List the integers that satisfy 2 < x ≤ 6.", "3, 4, 5, 6", ["2 is not included", "6 is included", "3, 4, 5, 6"])),
   item("LO2", "Show x > 2 on a number line.", "Open circle at 2, arrow to the right",
        ["Circle at 2", "> leaves 2 out: open circle", "Greater than: arrow to the right"],
        tw("Show x ≤ −1 on a number line.", "Filled circle at −1, arrow to the left", ["Circle at −1", "≤ includes −1: filled", "Arrow to the left"])),
   item("LO2", "Use the number line. Write the inequality shown.", "x < −3",
        ["Circle at −3", "Open: −3 is not included", "Arrow left: x < −3"],
        tw("A number line has an open circle at 5 and an arrow to the right. Write the inequality.", "x > 5", ["Circle at 5", "Open: not included", "Arrow right: x > 5"]),
        graph=inl(-6, 2, lt(-3))),
   item("LO1", "Write 4 < x starting with x.", "x > 4",
        ["4 is less than x", "so x is greater than 4", "x > 4"],
        tw("Write −2 ≥ x starting with x.", "x ≤ −2", ["−2 is greater than or equal to x", "so x is less than or equal to −2", "x ≤ −2"]))],
  "silver": [
   item("LO2", "Show −3 < x ≤ 2 on a number line.", "Open circle at −3, filled circle at 2, joined",
        ["Ends: −3 and 2", "< : open at −3; ≤ : filled at 2", "Join them with a line"],
        tw("Show 1 ≤ x < 5 on a number line.", "Filled circle at 1, open circle at 5, joined", ["Ends: 1 and 5", "filled at 1, open at 5", "Join them"])),
   item("LO1", "x is an integer and −4 < x ≤ 1. Write the smallest and the largest possible values of x.", "−3 and 1",
        ["−4 is not included", "1 is included", "smallest −3, largest 1"],
        tw("x is an integer and 3 ≤ x < 8. Write the smallest and the largest possible values of x.", "3 and 7", ["3 is included", "8 is not included", "3 and 7"])),
   item("LO2", "A number line has a filled circle at −2 and an open circle at 3, joined. Write the inequality, then list its integers.", "−2 ≤ x < 3: −2, −1, 0, 1, 2",
        ["Filled at −2: −2 ≤ x", "Open at 3: x < 3", "−2, −1, 0, 1, 2"],
        tw("A number line has an open circle at −5 and a filled circle at 2, joined. Write the inequality, then list its integers.", "−5 < x ≤ 2: −4, −3, −2, −1, 0, 1, 2", ["−5 < x", "x ≤ 2", "−4 up to 2"])),
   item("LO1", "Write in symbols: x is at least 2 and less than 7.", "2 ≤ x < 7",
        ["at least 2: 2 ≤ x", "less than 7: x < 7", "2 ≤ x < 7"],
        tw("Write in symbols: x is more than −5 and at most 0.", "−5 < x ≤ 0", ["more than −5: −5 < x", "at most 0: x ≤ 0", "−5 < x ≤ 0"])),
   item("LO1", "How many integers satisfy −10 < x < 10?", "19",
        ["−9 up to 9", "9 negatives, zero and 9 positives", "19"],
        tw("How many integers satisfy −6 ≤ x ≤ 6?", "13", ["−6 up to 6", "6 + 1 + 6", "13"]))],
  "gold": [
   item("LO1", "x is an integer and −3 ≤ x < 4. Find the sum of all the possible values of x.", "0",
        ["−3, −2, −1, 0, 1, 2, 3", "−3 and 3 cancel, −2 and 2, −1 and 1", "sum = 0"],
        tw("x is an integer and −5 < x ≤ 6. Find the sum of all the possible values of x.", "11", ["−4 up to 6", "−4 to 4 cancel out", "5 + 6 = 11"])),
   item("LO2", "Use the number line. Two sets are drawn. Write one inequality for the numbers that are in both sets.", "−2 < x ≤ 3",
        ["A: x > −2", "B: x ≤ 3", "both: −2 < x ≤ 3"],
        tw("Set A is x ≥ 1. Set B is x < 6. Write one inequality for the numbers in both sets.", "1 ≤ x < 6", ["A: from 1, included", "B: up to 6, not included", "1 ≤ x < 6"]),
        graph=inl(-4, 5, gt(-2, label="A"), le(3, label="B"))),
   item("LO1", "Explain why x > 3 and x ≥ 4 are the same set for integers, but not for all numbers.", "For integers, both start at 4. But 3.5 is in x > 3 and not in x ≥ 4.",
        ["Integers in x > 3: 4, 5, 6, …", "Integers in x ≥ 4: 4, 5, 6, …", "A decimal such as 3.5 is in x > 3 only"],
        tw("Explain why x < 2 and x ≤ 1 are the same set for integers, but not for all numbers.", "Both have 1, 0, −1, … But 1.5 is in x < 2 and not in x ≤ 1.", ["Integers: 1, 0, −1, …", "the same for both", "1.5 is only in x < 2"])),
   item("LO2", "k is an integer. The set k ≤ x < 7 contains exactly 4 integers. Find k, then show the set on a number line.", "k = 3: filled circle at 3, open circle at 7, joined",
        ["7 is not included: the integers are 6, 5, 4, 3", "so k = 3", "filled at 3, open at 7, joined"],
        tw("k is an integer. The set −2 < x ≤ k contains exactly 5 integers. Find k.", "k = 3", ["−2 is not included: start at −1", "−1, 0, 1, 2, 3", "k = 3"])),
   item("LO1", "Write an inequality using < at both ends whose only integers are −1, 0, 1 and 2.", "−2 < x < 3",
        ["< leaves the ends out", "so the ends are one step outside: −2 and 3", "−2 < x < 3"],
        tw("Write an inequality using ≤ at both ends whose only integers are 4, 5 and 6.", "4 ≤ x ≤ 6", ["≤ keeps the ends in", "ends 4 and 6", "4 ≤ x ≤ 6"]))]},
 "exitWritten": True,
 "exitA": [{"q": "List the integers that satisfy −2 < x ≤ 2.", "a": "−1, 0, 1, 2"},
           {"q": "Show −1 ≤ x < 3 on a number line.", "a": "Filled circle at −1, open circle at 3, joined"}],
 "exitB": [{"q": "List the integers that satisfy −3 ≤ x < 1.", "a": "−3, −2, −1, 0"},
           {"q": "Show 0 < x ≤ 4 on a number line.", "a": "Open circle at 0, filled circle at 4, joined"}],
 "plenary": {"q": "How can you tell from a number line whether the end number is in the set?",
   "follow": "Next lesson: inequalities and substitution, testing which values make an inequality true.",
   "graph": tbl(["inequality", "circle at 2", "arrow"], [["x > 2", "open", "right"], ["x ≥ 2", "filled", "right"], ["x < 2", "open", "left"], ["x ≤ 2", "filled", "left"]]),
   "notes": "Open circle: the number is not in the set. Filled circle: it is. The arrow shows which way the set goes."},
}
save(Ld, "u3-l1")
