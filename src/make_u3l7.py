# Builds u3-l7.json: Year 8 Unit 3 Lesson 7, Bar model inequalities (deriving inequalities; always, sometimes or never true)
import sys, itertools; sys.path.insert(0, "/home/claude/web/u3lib")
from common import *
from kw import KW
A1, A2, A3, A4 = "accent1", "accent2", "accent3", "accent4"

def item(lo, q, a, ms, twin, graph=None):
    x = {"ms": ms, "twin": twin}
    if graph: x["graph"] = graph
    return [lo, q, a, x]
def tw(q, a, ms, graph=None):
    t = {"q": q, "a": a, "ms": ms}
    if graph: t["graph"] = graph
    return t
OPS = {">": lambda a, b: a > b, "≥": lambda a, b: a >= b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b}

# ---------- checks ----------
# always / sometimes / never, for a claim about x and y given a condition, by testing many pairs
GRID = [i / 4 for i in range(0, 161)]
def asn(given, claim, pairs=True):
    vals = [(x, y) for x in GRID for y in GRID if given(x, y)] if pairs else [(x, None) for x in [i / 4 for i in range(-80, 161)] if given(x, None)]
    t = [claim(x, y) for x, y in vals]
    return "always" if all(t) else "never" if not any(t) else "sometimes"
def A_(given, claim, want, pairs=True): assert asn(given, claim, pairs) == want, (asn(given, claim, pairs), want)
G = lambda x, y: x > y
# Do Now
assert all((3 * x + 2 > x + 10) == (x > 4) for x in GRID) and (1 + 5, 4 + 5) == (6, 9) and 7 + 29 * 3 == 94 and 4 * 17 + 4 * 3 == 80
# cycle 1: deriving inequalities
assert 10 - 4 == 6 and 3 + 3 == 6
A_(G, lambda x, y: x + 3 > y + 3, "always"); A_(G, lambda x, y: 2 * x > 2 * y, "always"); A_(G, lambda x, y: x / 2 > y / 2, "always")
A_(lambda x, y: 3 * x > 12, lambda x, y: 3 * x + 5 > 17, "always", False); A_(lambda x, y: 3 * x > 12, lambda x, y: 6 * x > 24, "always", False); A_(lambda x, y: 3 * x > 12, lambda x, y: x > 4, "always", False)
A_(lambda x, y: x + 4 > 10, lambda x, y: x > 6, "always", False)                          # pair 1
A_(G, lambda x, y: x + 5 > y + 5, "always"); A_(G, lambda x, y: x - 2 > y - 2, "always")  # mcq 1
A_(lambda x, y: 2 * x < 16, lambda x, y: 2 * x + 3 < 19, "always", False)                 # mcq 2
A_(lambda x, y: 4 * x > 20, lambda x, y: 8 * x > 40, "always", False); A_(lambda x, y: 4 * x > 20, lambda x, y: 4 * x + 3 > 23, "always", False)   # misconception
assert 10 - 3 == 7 and 12 - 5 == 7
A_(lambda x, y: 3 * x > 12, lambda x, y: x > 4, "always", False); assert 12 + 5 == 17 and 12 * 2 == 24 and 9 + 6 == 15 and 20 / 2 == 10
assert 30 - 8 == 22 and 11 * 2 == 22 and 6 + 2 == 8 and 5 + 3 == 8 and 32 / 2 == 16
A_(lambda x, y: x > 6 and y > 2, lambda x, y: x + y > 8, "always"); A_(lambda x, y: x < 5 and y < 3, lambda x, y: x + y < 8, "always")
# cycle 2: always, sometimes or never
A_(G, lambda x, y: x + 1 > y + 4, "sometimes"); assert 10 + 1 > 1 + 4 and not (3 + 1 > 2 + 4)   # concept
A_(G, lambda x, y: x + 7 > y + 7, "always"); A_(G, lambda x, y: 3 * x > 3 * y, "always")
A_(G, lambda x, y: x + 2 > y + 5, "sometimes"); A_(G, lambda x, y: x + 1 > y + 3, "sometimes")
A_(G, lambda x, y: x + 4 < y + 1, "never"); A_(G, lambda x, y: x - 3 < y - 3, "never")
A_(G, lambda x, y: x + 4 > y + 4, "always"); A_(G, lambda x, y: x + 1 > y + 5, "sometimes")     # mcqs
A_(G, lambda x, y: x + 2 > y + 8, "sometimes"); assert not (3 + 2 > 2 + 8) and 20 + 2 > 1 + 8  # misconception
A_(G, lambda x, y: x + 6 > y + 6, "always"); A_(G, lambda x, y: 4 * x > 4 * y, "always"); A_(G, lambda x, y: x - 5 > y - 5, "always"); A_(G, lambda x, y: x + 2 < y + 2, "never"); A_(G, lambda x, y: y < x, "always")
A_(G, lambda x, y: x + 1 > y + 4, "sometimes"); A_(G, lambda x, y: x + 7 > y + 3, "always"); A_(G, lambda x, y: x + 3 < y + 1, "never"); A_(G, lambda x, y: x - 4 > y, "sometimes"); A_(G, lambda x, y: x + 4 > y, "always")
A_(lambda x, y: x > 5, lambda x, y: x > 8, "sometimes", False); A_(lambda x, y: x < 10, lambda x, y: x > 11, "never", False)
A_(lambda x, y: x > y and y > 5, lambda x, y: x > 5, "always"); A_(G, lambda x, y: 2 * x > x + y, "always"); A_(lambda x, y: x > 4, lambda x, y: 2 * x + 1 > 11, "sometimes", False)
A_(lambda x, y: x > y, lambda x, y: x - 1 > y - 1, "always")                                   # problem (a)
A_(lambda x, y: x > y, lambda x, y: x + 2 > y + 5, "sometimes"); assert 10 + 2 > 4 + 5 and not (6 + 2 > 5 + 5)   # problem (c)
A_(G, lambda x, y: x + 3 < y + 1, "never"); A_(G, lambda x, y: x + 1 > y + 3, "sometimes")      # hinge 2
A_(lambda x, y: 3 * x > 15, lambda x, y: 3 * x + 2 > 17, "always", False)                       # hinge 1
# practice
A_(lambda x, y: x + 6 > 15, lambda x, y: x > 9, "always", False); A_(lambda x, y: x + 2 > 9, lambda x, y: x > 7, "always", False)
assert 14 + 3 == 17 and 21 + 4 == 25
A_(G, lambda x, y: x + 8 > y + 8, "always"); A_(G, lambda x, y: 5 * x > 5 * y, "always"); A_(G, lambda x, y: x + 3 < y + 3, "never"); A_(G, lambda x, y: x - 1 < y - 1, "never")
A_(lambda x, y: x + 5 > 12, lambda x, y: x + 9 > 16 and x > 7, "always", False); A_(lambda x, y: x + 3 < 10, lambda x, y: x + 8 < 15 and x < 7, "always", False)
A_(G, lambda x, y: x + 2 > y + 6, "sometimes"); assert 10 + 2 > 1 + 6 and not (5 + 2 > 4 + 6); A_(G, lambda x, y: x + 6 > y + 2, "always"); A_(G, lambda x, y: x + 10 > y + 1, "always")
A_(lambda x, y: x > 3 and y > 4, lambda x, y: x + y > 7, "always"); A_(lambda x, y: x < 2 and y < 6, lambda x, y: x + y < 8, "always")
A_(lambda x, y: 2 * x + 1 > 9, lambda x, y: 4 * x + 2 > 18 and x > 4 and 2 * x - 3 > 5, "always", False); A_(lambda x, y: 3 * x - 1 <= 14, lambda x, y: 6 * x - 2 <= 28 and x <= 5 and 3 * x + 4 <= 19, "always", False)
assert [asn(lambda x, y: x > 5, c, False) for c in (lambda x, y: x > 2, lambda x, y: x > 7, lambda x, y: x < 4, lambda x, y: 2 * x > 10)] == ["always", "sometimes", "never", "always"]
assert [asn(lambda x, y: x < 8, c, False) for c in (lambda x, y: x < 10, lambda x, y: x < 6, lambda x, y: x > 9, lambda x, y: x + 2 < 10)] == ["always", "sometimes", "never", "always"]
A_(G, lambda x, y: x - y > 0, "always"); A_(lambda x, y: x < y, lambda x, y: y - x > 0, "always"); A_(G, lambda x, y: 2 * x > x + y, "always"); A_(G, lambda x, y: x + x > y + y, "always")
assert all((3 * x > 2 * x + 5) == (x > 5) for x in GRID) and all((4 * x < 3 * x + 7) == (x < 7) for x in GRID)
# exit tickets
A_(lambda x, y: 4 * x < 20, lambda x, y: 4 * x + 3 < 23 and x < 5, "always", False); A_(G, lambda x, y: x + 2 > y + 6, "sometimes")
A_(lambda x, y: 3 * x >= 18, lambda x, y: 3 * x - 5 >= 13 and x >= 6, "always", False); A_(G, lambda x, y: x + 5 > y + 1, "always")

# ---------- diagrams ----------
def bars(top, bot, top_lab, bot_lab, sym=None):
    """two bars from (width, text, colour) pieces"""
    return bmod([(top_lab, top), (bot_lab, bot)], top=f"{top_lab} {sym} {bot_lab}" if sym else None)
XY = bars([(9, "x", A1)], [(6, "y", A2)], "x", "y")
XY3 = bars([(9, "x", A1), (3, "3", A4)], [(6, "y", A2), (3, "3", A4)], "x + 3", "y + 3", ">")
XY2 = bars([(9, "x", A1), (9, "x", A1)], [(6, "y", A2), (6, "y", A2)], "2x", "2y", ">")
XY14 = bars([(9, "x", A1), (1, "1", A4)], [(6, "y", A2), (4, "4", A4)], "x + 1", "y + 4")
XY14B = bars([(6.5, "x", A1), (1, "1", A4)], [(6, "y", A2), (4, "4", A4)], "x + 1", "y + 4")
XP = lambda c, n, longer=True, w=None: bars([(w or (n - c + (1.5 if longer else -1.5)), "x", A1), (c, str(c), A4)], [(n, str(n), A3)], f"x + {c}", str(n))
ROPES = bars([(10, "A", A1)], [(7, "B", A2)], "rope A", "rope B")

Ld = {
 "id": "U3-L7", "unit": "Year 8 · Forming and solving inequalities", "title": "Bar model inequalities",
 "objectives": [
  {"n": "1", "short": "Deriving inequalities", "head": "Deriving inequalities from bar models",
   "text": "I can read an inequality from a bar model and derive new inequalities by doing the same to both sides.",
   "pos": "Be able to identify inequalities from pictorial representations; be able to derive inequality relationships from given inequalities", "cycle": "Part 1"},
  {"n": "2", "short": "Always, sometimes, never", "head": "Always, sometimes or never true",
   "text": "I can decide whether a new inequality is always, sometimes or never true, and show it with values or a bar model.",
   "pos": "Experience modifying and comparing inequalities; experience manipulating inequalities through scaling and translation", "cycle": "Part 2"}],
 "timing": TIMING("deriving inequalities from bar models", "always, sometimes or never true"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Inequality symbols", "remind": "> means greater than, < less than; ≥ and ≤ include equal.", "eg": "x > y: x is bigger than y"},
  {"title": "Solving inequalities", "remind": "Do the same to both sides: the symbol stays the same when you add, subtract or divide by a positive number.", "eg": "3x > 12, so x > 4"},
  {"title": "Counterexamples", "remind": "One example that doesn't work shows a statement isn't always true.", "eg": "‘x + 1 > 5 for every x’: x = 2 gives 3 > 5, false"}],
 "explore": {"title": "the bar tester",
  "intro": "A guided investigation, then free play. Bar x is longer than bar y. A new inequality changes both bars. Drag x and y, test lots of pairs, then decide: always, sometimes or never true?",
  "prompts": ["Which changes always keep the top bar longer?", "How can you show something is only sometimes true?", "How could a change make it never true?", "Why does one counterexample not prove ‘never’?"]},
 "keywords": [KW["always true"], KW["sometimes true"], KW["never true"], KW["derive"], KW["counterexample"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U3 L6 Forming and solving inequalities", "q": "Solve 3x + 2 > x + 10.", "a": "x > 4"},
  {"tag": "LAST WEEK · Y8 U3 L3 Further inequalities", "q": "1 < x < 4. Write an inequality for x + 5.", "a": "6 < x + 5 < 9"},
  {"tag": "LAST MONTH · Y8 U1 L7 Generalising linear sequences", "q": "Find the 30th term of 7, 10, 13, 16, …", "a": "7 + 29 × 3 = 94"},
  {"tag": "LAST YEAR · Y7 U4 L3 Distributivity and order of operations", "q": "Work out 4 × 17 + 4 × 3.", "a": "4 × 20 = 80"}],
 "cycles": [
  {"short": "Deriving inequalities", "title": "Deriving inequalities from bar models", "los": "Objective 1", "sectionAnim": "derive",
   "concept": {"title": "Same change, same order",
    "points": ["Bar x is longer than bar y: x > y.",
               "Add 3 to both bars and x + 3 is still the longer bar: x + 3 > y + 3.",
               "Double both bars: 2x > 2y. Halve both: x ÷ 2 > y ÷ 2. The longer bar stays longer."],
    "key": "Do the same to both bars and the longer bar stays longer",
    "graph": XY3,
    "notes": "This is why solving works: every step does the same to both sides."},
   "pairs": [
    {"change": "reading a bar model.",
     "method": {"title": "Read the bars", "steps": [["Write each bar as an expression.", "x + 4 and 10"], ["Which bar is longer?", "the top bar"], ["Write the inequality.", "x + 4 > 10"]]},
     "ido": {"q": "The top bar is x + 4 and the bottom bar is 10. The top bar is longer. Write the inequality, then solve it.", "steps": ["x + 4 > 10", "Take 4 off both bars", "x > 6"], "graph": XP(4, 10)},
     "wedo": {"q": "The top bar is x + 3 and the bottom bar is 10. The top bar is shorter. Write the inequality, then solve it.", "steps": ["x + 3 < 10", "Take 3 off both bars", "x < 7"]}},
    {"change": "adding or taking away.",
     "method": {"title": "Add or take the same", "steps": [["Start from what you know.", "3x > 12"], ["Add or take the same from both sides.", "+ 5: 3x + 5 > 17"], ["The symbol stays the same.", "3x − 2 > 10"]]},
     "ido": {"q": "3x > 12. Write inequalities for 3x + 5 and for 3x − 2.", "steps": ["Add 5 to both sides: 3x + 5 > 17", "Take 2 off both sides: 3x − 2 > 10", "The symbol stays >"]},
     "wedo": {"q": "x + 4 < 9. Write inequalities for x + 10 and for x.", "steps": ["Add 6 to both sides: x + 10 < 15", "Take 4 off both sides", "x < 5"]}},
    {"change": "multiplying or dividing.",
     "method": {"title": "Scale both sides", "steps": [["Start from what you know.", "3x > 12"], ["Multiply both sides by the same positive number.", "× 2: 6x > 24"], ["Or divide both sides.", "÷ 3: x > 4"]]},
     "ido": {"q": "3x > 12. Write inequalities for 6x and for x.", "steps": ["Double both sides: 6x > 24", "Divide both sides by 3", "x > 4"]},
     "wedo": {"q": "4x ≥ 20. Write inequalities for 2x and for 8x.", "steps": ["Halve both sides: 2x ≥ 10", "Double both sides", "8x ≥ 40"]}}],
   "cloze": {"text": "If x > y, adding the {same} amount to both sides keeps the inequality {true}. Multiplying both sides by the same {positive} number keeps it true too.",
             "extra": ["different", "false", "any"]},
   "mcqs": [
    {"q": "x > y. Which inequality must be true?", "opts": ["x + 5 > y + 5", "x + 5 < y + 5", "x + 5 > y + 7", "5x < 5y"], "ans": "A",
     "why": ["✓ the same added to both keeps the symbol", "Adding the same to both keeps the symbol", "Different amounts added: only sometimes true", "Multiplying by 5 keeps the symbol"], "notes": ""},
    {"q": "2x < 16. Complete: 2x + 3 < ?", "opts": ["19", "16", "13", "11"], "ans": "A",
     "why": ["✓ 16 + 3 = 19", "Added 3 to one side only", "Took 3 off instead of adding", "Worked out x + 3: 8 + 3"], "notes": ""}],
   "miscons": [
    {"who": "Mia", "task": "4x > 20. Write two more inequalities that must be true.",
     "lines": ["4x + 3 > 23", "8x > 23", "x > 5"], "wrong": 1,
     "why": "8x is double 4x, so double the 20 too: 8x > 40.",
     "fix": ["4x + 3 > 23", "8x > 40", "x > 5"], "notes": "Check x = 6: 8x = 48 > 40 ✓."}],
   "activity": {"title": "Deriving inequalities", "mins": 7,
    "tiers": {"green": [
       {"q": "The top bar is x + 3 and the bottom bar is 10. The top bar is longer. Write the inequality.", "a": "x + 3 > 10"},
       {"q": "x > y. Which symbol goes between x + 4 and y + 4?", "a": ">"},
       {"q": "x < y. Which symbol goes between 3x and 3y?", "a": "<"},
       {"q": "x ≥ y. Which symbol goes between x − 2 and y − 2?", "a": "≥"},
       {"q": "The top bar is x + 5, the bottom bar is 12, and the top bar is shorter. Solve the inequality.", "a": "x + 5 < 12, so x < 7"}],
     "yellow": [
       {"q": "3x > 12. What can you say about x?", "a": "x > 4"},
       {"q": "3x > 12. Complete: 3x + 5 > ?", "a": "17"},
       {"q": "3x > 12. Complete: 6x > ?", "a": "24"},
       {"q": "x + 4 < 9. Complete: x + 10 < ?", "a": "15"},
       {"q": "4x ≥ 20. Complete: 2x ≥ ?", "a": "10"}],
     "red": [
       {"q": "5x < 30. Complete: 5x − 8 < ?", "a": "22"},
       {"q": "2x + 3 > 11. Complete: 4x + 6 > ?", "a": "22"},
       {"q": "x > 6 and y > 2. Complete: x + y > ?", "a": "8"},
       {"q": "x < 5 and y < 3. Complete: x + y < ?", "a": "8"},
       {"q": "6x + 2 ≥ 32. Complete: 3x + 1 ≥ ?", "a": "16"}]},
    "graph": {"tier": "green", **XP(3, 10)}},
   "hinge": {"q": "3x > 15. Which must be true?", "opts": ["3x + 2 > 17", "3x + 2 > 19", "x > 15", "3x < 15"], "ans": "A", "fs": "30",
    "why": ["✓ add 2 to both sides", "15 + 2 = 17, not 19", "Divide both sides by 3: x > 5", "Nothing has changed sides: the symbol stays >"], "notes": ""}},
  {"short": "Always, sometimes, never", "title": "Always, sometimes or never true", "los": "Objective 2", "sectionAnim": "asn",
   "concept": {"title": "Test the change",
    "points": ["x > y. Is x + 1 > y + 4 true? The bars change by different amounts.",
               "x = 10, y = 1: 11 > 5 ✓. x = 3, y = 2: 4 > 6 ✗.",
               "One pair works and one doesn't, so it is sometimes true."],
    "key": "Same change to both: always. Different changes: test values. A change that turns it round: never",
    "graph": XY14,
    "notes": "To show ‘sometimes’, give one example that works and one counterexample."},
   "pairs": [
    {"change": "the same change to both.",
     "method": {"title": "Always true", "steps": [["Look at what happens to each side.", "both get + 7"], ["The same change keeps the longer bar longer.", "x + 7 > y + 7"], ["So it is always true.", "always"]]},
     "ido": {"q": "x > y. Is x + 7 > y + 7 always, sometimes or never true?", "steps": ["Both sides get + 7", "The longer bar stays longer", "Always true"], "graph": bars([(9, "x", A1), (7, "7", A4)], [(6, "y", A2), (7, "7", A4)], "x + 7", "y + 7", ">")},
     "wedo": {"q": "x > y. Is 3x > 3y always, sometimes or never true?", "steps": ["Both sides × 3", "The longer bar stays longer", "Always true"]}},
    {"change": "different changes.",
     "method": {"title": "Sometimes true", "steps": [["The sides change by different amounts.", "+ 2 and + 5"], ["Find a pair that works.", "x = 10, y = 1: 12 > 6 ✓"], ["Find a pair that doesn't.", "x = 5, y = 4: 7 > 9 ✗"]]},
     "ido": {"q": "x > y. Is x + 2 > y + 5 always, sometimes or never true?", "steps": ["x = 10, y = 1: 12 > 6 ✓", "x = 5, y = 4: 7 > 9 ✗", "Sometimes true"]},
     "wedo": {"q": "x > y. Is x + 1 > y + 3 always, sometimes or never true?", "steps": ["x = 9, y = 1: 10 > 4 ✓", "x = 3, y = 2: 4 > 5 ✗", "Sometimes true"]}},
    {"change": "a change that turns it round.",
     "method": {"title": "Never true", "steps": [["Compare with the same change.", "x + 4 > y + 4"], ["The right side is even smaller.", "y + 4 > y + 1"], ["So the left side is always bigger.", "x + 4 < y + 1 is never true"]]},
     "ido": {"q": "x > y. Is x + 4 < y + 1 always, sometimes or never true?", "steps": ["x + 4 > y + 4", "and y + 4 > y + 1", "So x + 4 < y + 1 is never true"]},
     "wedo": {"q": "x > y. Is x − 3 < y − 3 always, sometimes or never true?", "steps": ["x − 3 > y − 3: the same change", "So x − 3 < y − 3 is false", "Never true"]}}],
   "cloze": {"text": "If a statement works for some values but not others, it is {sometimes} true. One {counterexample} shows it isn't always true. If no values work, it is {never} true.",
             "extra": ["always", "boundary", "integer"]},
   "mcqs": [
    {"q": "x > y. Is x + 4 > y + 4 always, sometimes or never true?", "opts": ["Always", "Sometimes", "Never", "Only if x > 4"], "ans": "A",
     "why": ["✓ the same added to both keeps it true", "The same change to both keeps it true every time", "x > y, so it can't be never", "It doesn't depend on how big x is"], "notes": ""},
    {"q": "x > y. Is x + 1 > y + 5 always, sometimes or never true?", "opts": ["Sometimes", "Always", "Never", "Always, if y > 5"], "ans": "A",
     "why": ["✓ x = 10, y = 1 works; x = 3, y = 2 doesn't", "Not always: x = 3, y = 2 gives 4 > 7, false", "Not never: x = 10, y = 1 gives 11 > 6", "The size of y doesn't decide it"], "notes": ""}],
   "miscons": [
    {"who": "Raj", "task": "x > y. Is x + 2 > y + 8 always, sometimes or never true?",
     "lines": ["Try x = 3, y = 2", "5 > 10 is false", "So it is never true"], "wrong": 2,
     "why": "One pair that fails shows it isn't always true, but try another: x = 20, y = 1 gives 22 > 9, true. So it is sometimes true.",
     "fix": ["Try x = 3, y = 2: false", "Try x = 20, y = 1: 22 > 9, true", "So it is sometimes true"], "notes": "Never true needs a reason that works for every pair, not one example."}],
   "activity": {"title": "Always, sometimes or never", "mins": 7,
    "tiers": {"green": [
       {"q": "x > y. Is x + 6 > y + 6 always, sometimes or never true?", "a": "Always"},
       {"q": "x > y. Is 4x > 4y always, sometimes or never true?", "a": "Always"},
       {"q": "x > y. Is x − 5 > y − 5 always, sometimes or never true?", "a": "Always"},
       {"q": "x > y. Is x + 2 < y + 2 always, sometimes or never true?", "a": "Never"},
       {"q": "x > y. Is y < x always, sometimes or never true?", "a": "Always"}],
     "yellow": [
       {"q": "x > y. Is x + 1 > y + 4 always, sometimes or never true?", "a": "Sometimes"},
       {"q": "x > y. Is x + 7 > y + 3 always, sometimes or never true?", "a": "Always"},
       {"q": "x > y. Is x + 3 < y + 1 always, sometimes or never true?", "a": "Never"},
       {"q": "x > y. Is x − 4 > y always, sometimes or never true?", "a": "Sometimes"},
       {"q": "x > y. Is x + 4 > y always, sometimes or never true?", "a": "Always"}],
     "red": [
       {"q": "x > 5. Is x > 8 always, sometimes or never true?", "a": "Sometimes"},
       {"q": "x < 10. Is x > 11 always, sometimes or never true?", "a": "Never"},
       {"q": "x > y and y > 5. Is x > 5 always, sometimes or never true?", "a": "Always"},
       {"q": "x > y. Is 2x > x + y always, sometimes or never true?", "a": "Always"},
       {"q": "x > 4. Is 2x + 1 > 11 always, sometimes or never true?", "a": "Sometimes"}]},
    "graph": {"tier": "green", **bars([(9, "x", A1), (6, "6", A4)], [(6, "y", A2), (6, "6", A4)], "x + 6", "y + 6", ">")}},
   "problem": {"title": "The two ropes",
    "context": "Rope A is longer than rope B.",
    "question": "(a) 1 m is cut off each rope. Which is longer now? (b) Both ropes are doubled in length. Which is longer? (c) 2 m is added to rope A and 5 m to rope B. Is A still longer: always, sometimes or never?",
    "think": ["Call the lengths x and y, with x > y.", "Do the same to both: the longer one stays longer.", "Different changes: try a pair that works and a pair that doesn't."],
    "graph": ROPES,
    "answer": ["(a) Rope A: x − 1 > y − 1, the same change to both.", "(b) Rope A: 2x > 2y.", "(c) Sometimes. A = 10 m, B = 4 m: 12 > 9 ✓. A = 6 m, B = 5 m: 8 > 10 ✗."],
    "notes": "In (c), A stays longer only when it was more than 3 m longer to start with."},
   "hinge": {"q": "x > y. Which is never true?", "opts": ["x + 3 < y + 1", "x + 1 > y + 3", "x + 3 > y + 1", "2x > 2y"], "ans": "A", "fs": "30",
    "why": ["✓ x + 3 > y + 3, which is more than y + 1", "Sometimes: x = 10, y = 1 works; x = 3, y = 2 doesn't", "Always: x + 3 > y + 3 > y + 1", "Always: the same change to both"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Use the bar model. The top bar, x + 6, is longer than the bottom bar, 15. Write and solve the inequality.", "x + 6 > 15, so x > 9", ["Top bar longer: >", "x + 6 > 15", "x > 9"],
        tw("Use the bar model. The top bar, x + 2, is longer than the bottom bar, 9. Write and solve the inequality.", "x + 2 > 9, so x > 7", ["x + 2 > 9", "Take 2 off both", "x > 7"], graph=XP(2, 9)),
        graph=XP(6, 15)),
   item("LO1", "x > y. Which symbol goes between x + 9 and y + 9?", ">", ["The same added to both", "The symbol stays", ">"],
        tw("x < y. Which symbol goes between x − 3 and y − 3?", "<", ["The same taken from both", "The symbol stays", "<"])),
   item("LO1", "2x < 14. Complete: 2x + 3 < ?", "17", ["Add 3 to both sides", "14 + 3", "17"],
        tw("3x > 21. Complete: 3x + 4 > ?", "25", ["Add 4 to both sides", "21 + 4", "25"])),
   item("LO2", "x > y. Is x + 8 > y + 8 always, sometimes or never true?", "Always: the same is added to both", ["Both get + 8", "The longer bar stays longer", "Always"],
        tw("x > y. Is 5x > 5y always, sometimes or never true?", "Always: both are multiplied by 5", ["Both × 5", "The longer bar stays longer", "Always"])),
   item("LO2", "x > y. Is x + 3 < y + 3 always, sometimes or never true?", "Never: x + 3 > y + 3", ["The same change to both", "x + 3 > y + 3", "So < is never true"],
        tw("x > y. Is x − 1 < y − 1 always, sometimes or never true?", "Never: x − 1 > y − 1", ["The same change", "x − 1 > y − 1", "Never"]))],
  "silver": [
   item("LO1", "4x > 20. Write three more inequalities that must be true.", "For example x > 5, 8x > 40 and 4x + 1 > 21", ["Divide by 4: x > 5", "Double: 8x > 40", "Add 1: 4x + 1 > 21"],
        tw("3x ≤ 12. Write three more inequalities that must be true.", "For example x ≤ 4, 6x ≤ 24 and 3x − 2 ≤ 10", ["x ≤ 4", "6x ≤ 24", "3x − 2 ≤ 10"])),
   item("LO1", "x + 5 > 12. Complete: x + 9 > ?, and x > ?", "16, and 7", ["Add 4 to both sides: 16", "Take 5 off both sides", "x > 7"],
        tw("x + 3 < 10. Complete: x + 8 < ?, and x < ?", "15, and 7", ["Add 5: 15", "Take 3 off", "x < 7"])),
   item("LO2", "x > y. Is x + 2 > y + 6 always, sometimes or never true? Give values to show it.", "Sometimes: x = 10, y = 1 gives 12 > 7 ✓; x = 5, y = 4 gives 7 > 10 ✗",
        ["Different changes: test values", "x = 10, y = 1: 12 > 7 ✓", "x = 5, y = 4: 7 > 10 ✗"],
        tw("x > y. Is x + 1 > y + 3 always, sometimes or never true? Give values to show it.", "Sometimes: x = 9, y = 1 gives 10 > 4 ✓; x = 3, y = 2 gives 4 > 5 ✗", ["x = 9, y = 1 ✓", "x = 3, y = 2 ✗", "Sometimes"])),
   item("LO2", "x > y. Is x + 6 > y + 2 always, sometimes or never true? Explain.", "Always: x + 6 > y + 6, and y + 6 > y + 2", ["Compare with the same change: x + 6 > y + 6", "y + 6 > y + 2", "Always"],
        tw("x > y. Is x + 10 > y + 1 always, sometimes or never true? Explain.", "Always: x + 10 > y + 10 > y + 1", ["x + 10 > y + 10", "y + 10 > y + 1", "Always"])),
   item("LO1", "x > 3 and y > 4. What can you say about x + y?", "x + y > 7", ["Add the two inequalities", "3 + 4 = 7", "x + y > 7"],
        tw("x < 2 and y < 6. What can you say about x + y?", "x + y < 8", ["Add them", "2 + 6 = 8", "x + y < 8"]))],
  "gold": [
   item("LO1", "2x + 1 > 9. Complete each one: 4x + 2 > ?, x > ? and 2x − 3 > ?", "18, 4 and 5", ["Double both sides: 18", "Take 1, then halve: x > 4", "Take 4 off both sides: 5"],
        tw("3x − 1 ≤ 14. Complete each one: 6x − 2 ≤ ?, x ≤ ? and 3x + 4 ≤ ?", "28, 5 and 19", ["Double: 28", "Add 1, divide by 3: 5", "Add 5: 19"])),
   item("LO2", "x > 5. Sort into always, sometimes and never true: x > 2, x > 7, x < 4, 2x > 10.", "Always: x > 2 and 2x > 10. Sometimes: x > 7. Never: x < 4",
        ["x > 5 means x > 2 too", "x = 6 fails x > 7; x = 8 passes", "x > 5 can't be below 4"],
        tw("x < 8. Sort into always, sometimes and never true: x < 10, x < 6, x > 9, x + 2 < 10.", "Always: x < 10 and x + 2 < 10. Sometimes: x < 6. Never: x > 9", ["x < 10 always", "x = 7 fails x < 6", "x can't be over 9"])),
   item("LO2", "x > y. Ali says x − y is always positive. Is he right? Explain with a bar model.", "Yes: bar x is longer than bar y, so taking y off x leaves a positive length",
        ["Draw x longer than y", "x − y is the extra piece", "It is always more than 0"],
        tw("x < y. Is y − x always positive? Explain.", "Yes: y is the longer bar, so y − x is the extra piece, more than 0", ["y is longer", "y − x is the extra piece", "Always positive"])),
   item("LO2", "x > y. Ben says 2x > x + y is never true. Show that he is wrong.", "Take x off both sides: x > y, which we know. So 2x > x + y is always true",
        ["Take x off both sides", "x > y", "Always true, not never"],
        tw("x > y. Cara says x + x > y + y is only sometimes true. Is she right?", "No: x + x > y + y is 2x > 2y, the same change to both, so it is always true", ["x + x = 2x", "2x > 2y", "Always"])),
   item("LO1", "The bar model shows that 3x is longer than 2x + 5. Write and solve the inequality.", "3x > 2x + 5, so x > 5",
        ["3x > 2x + 5", "Take 2x off both bars", "x > 5"],
        tw("The bar model shows that 4x is shorter than 3x + 7. Write and solve the inequality.", "4x < 3x + 7, so x < 7", ["4x < 3x + 7", "Take 3x off", "x < 7"], graph=bars([(1.6, "x", A1)] * 4, [(1.6, "x", A1)] * 3 + [(7, "7", A4)], "4x", "3x + 7", "<")),
        graph=bars([(6.5, "x", A1)] * 3, [(6.5, "x", A1)] * 2 + [(5, "5", A4)], "3x", "2x + 5", ">"))]},
 "exitWritten": True,
 "exitA": [{"q": "4x < 20. Write an inequality for 4x + 3, and one for x.", "a": "4x + 3 < 23 and x < 5"},
           {"q": "x > y. Is x + 2 > y + 6 always, sometimes or never true? Show it.", "a": "Sometimes: x = 10, y = 1 gives 12 > 7 ✓; x = 5, y = 4 gives 7 > 10 ✗"}],
 "exitB": [{"q": "3x ≥ 18. Write an inequality for 3x − 5, and one for x.", "a": "3x − 5 ≥ 13 and x ≥ 6"},
           {"q": "x > y. Is x + 5 > y + 1 always, sometimes or never true? Explain.", "a": "Always: x + 5 > y + 5, and y + 5 > y + 1"}],
 "plenary": {"q": "x > y. What can you do to both sides and be sure it stays true?",
   "follow": "Next lesson: solving inequalities with written methods, including when the symbol has to turn round.",
   "graph": tbl(["change to x > y", "result"], [["+ 3 to both", "always true"], ["× 2 to both", "always true"], ["+ 1 and + 4", "sometimes true"], ["turn the symbol round", "never true"]], widths=[8, 6]),
   "notes": "Adding, subtracting, and multiplying or dividing by a positive number keep it true. Next lesson: what happens when we multiply by a negative."},
}
save(Ld, "u3-l7")
