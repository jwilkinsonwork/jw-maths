# Builds u2-l1.json: Year 8 Unit 2 Lesson 4, Bar modelling
import sys; sys.path.insert(0, "/home/claude/web/u2lib")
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
def bar(k, x, c, total):
    """A bar model of k lots of x plus c, under a bar of the total."""
    segs = [(x, "x", A1)] * k + ([(c, str(c), A4)] if c else [])
    return bmod([("", segs)], top=str(total))


# L.O.1 solve two-step equations by balancing, shown on a bar model and in algebra
# L.O.2 form an equation from a perimeter and solve it by balancing
# L.O.1 draw a comparison bar model from a story and read off the equation
# L.O.2 solve the equation from a bar model, then answer the question asked (often not x)

def bars(rows, total=None, diff=None):
    """rows: [(name, [parts])], a part is "x", a number (extra), or -n (a gap of n, dashed)."""
    out = []
    for name, parts in rows:
        segs = []
        for p in parts:
            if p == "x": segs.append((10, "x", A1))
            elif isinstance(p, tuple): segs.append((p[0], p[1], p[2]))
            elif p < 0: segs.append((4, str(-p), "none"))
            else: segs.append((4, str(p), A4))
        out.append((name, segs))
    return bmod(out, brace=total)
def short(name, n):  # x shortened by n: drawn as a bar of x − n with a dashed gap of n
    return (name, [(6, f"x − {n}", A1), (4, str(n), "none")])

# checks
assert 4 * 6 + 6 == 30 and 5 * 10 - 2 == 48 and 0.3 * 70 == 21 and 25 * 16 == 400
assert 2 * 16 + 5 == 37 and 2 * 21 + 8 == 50 and 4 * 12 == 48 and 5 * 13 == 65 and 2 * 23 - 6 == 40 and 2 * 17 - 4 == 30
assert 2 * 12 + 7 == 31 and 3 * 12 == 36 and 9 + 36 == 45
assert 2 * 11 + 3 == 25 and 2 * 16 + 9 == 41 and 6 * 9 == 54 and 2 * 23 - 7 == 39 and 3 * 14 == 42 and 3 * 11 + 4 == 37
assert 3 * 20 + 10 == 70 and 4 * 15 == 60 and 4 * 20 + 12 == 92 and 3 * 9 - 9 == 18 and 18 + 32 == 50 and 32 - 18 == 14
assert 4 * 7 == 28 and 3 * 11 + 5 == 38 and 3 * 11 + 5 - 11 == 27 and 4 * 10 + 3 == 43 and 15 + 20 + 30 == 65 and 10 + 14 + 30 == 54
assert 4 * 9 - 9 == 27 and 5 * 8 - 8 == 32 and 3 * 15 == 45 and 17 + 23 == 40 and 16 + 48 == 64
assert 3 * 12 == 36 and 20 + 30 == 50 and 5 * 7 == 35 and 4 * 13 == 52 and 19 + 27 == 46 and 21 + 30 == 51 and 10 + 32 == 42 and 45 - 9 == 36
assert 15 + 21 + 42 == 78 and 20 + 40 + 40 == 100 and 4 * 3 + 6 == 2 * (3 + 6) and 15 + 60 == 75 and 24 - 6 == 12 + 6
assert 30 + 60 + 40 == 130 and 3 * 10 + 3 == 33
assert 2 * 17 + 6 == 40 and 4 * 12 == 48 and 9 + 27 == 36 and 9 + 36 == 45 and 14 + 19 == 33 and 16 + 25 == 41
assert 21 + 26 == 47 and 16 + 13 == 29 and 11 + 35 == 46 and 10 + 21 == 31 and 15 + 36 == 51 and 15 + 49 == 64 and 54 - 9 == 45 and 39 - 13 == 26
assert 17 + 22 + 34 == 73 and 10 + 12 + 30 == 52 and 9 + 13 + 26 == 48 and 14 + 12 + 36 == 62 and 24 + 36 == 60 and 19 + 26 == 45
assert 20 + 4 == 3 * (4 + 4) and 40 + 5 == 3 * (10 + 5) and 30 - 10 == 10 + 10 and 40 - 16 == 8 + 16 and 2 * (18 + 6) == 48 and 2 * (15 + 10) == 50
assert 11 + 33 == 44 and 16 + 23 == 39 and 11 + 44 == 55 and 19 + 28 == 47

Ld = {
 "id": "U2-L4", "unit": "Year 8 · Forming and solving equations", "title": "Bar modelling",
 "objectives": [
  {"n": "1", "short": "Bar models", "head": "Bar models from words",
   "text": "I can draw a bar model for a problem and write the equation it shows.",
   "pos": "Be able to use bar models to write linear equations; experience representing algebraic relationships pictorially", "cycle": "Part 1"},
  {"n": "2", "short": "Solving", "head": "Solving problems with bar models",
   "text": "I can use a bar model to form and solve an equation, then answer the question that was asked.",
   "pos": "Be able to use bar models to solve linear equations; experience manipulating algebraic relationships", "cycle": "Part 2"}],
 "timing": TIMING("bar models from words", "solving problems with bar models"), "pace": PACE,
 "resources": "Mini whiteboards. Exit ticket B slips.",
 "prereq": [
  {"title": "Two-step equations", "remind": "Undo the + or − first, then divide.", "eg": "3x + 5 = 26, so x = 7"},
  {"title": "Collecting like terms", "remind": "Add the x terms together.", "eg": "x + 3x = 4x"},
  {"title": "More than, times as many", "remind": "'5 more' adds 5. '3 times as many' is three equal amounts.", "eg": "x + 5 and 3x"}],
 "explore": {"title": "bar model builder",
  "intro": "A guided investigation, then free play. Read the story, build each person's bar from x blocks and number blocks, then read off the equation and solve it.",
  "prompts": ["How do you show '3 times as many' with blocks?", "How do you show 'younger than' or 'fewer'?", "Where does the total go?", "Is x always the answer the question wants?"]},
 "keywords": [KW["bar model"], KW["unknown"], KW["equation"], KW["solution"], KW["coefficient"]],
 "doNow": [
  {"tag": "YESTERDAY · Y8 U2 L3 Perimeter equations", "q": "A rectangle is (x + 3) cm long and x cm wide. Its perimeter is 30 cm. Find x.", "a": "x = 6"},
  {"tag": "LAST WEEK · Y8 U1 L8 Position-to-term rules", "q": "A sequence has nth term 5n − 2. Which term is 48?", "a": "The 10th term"},
  {"tag": "LAST MONTH · Y7 U17 L4 Percentages of quantities", "q": "Find 30% of 70.", "a": "21"},
  {"tag": "LAST YEAR · Y7 U2 L8 Number talk", "q": "Work out 25 × 16 in your head. Explain your method.", "a": "400 (25 × 4 × 4 = 100 × 4)"}],
 "cycles": [
  {"short": "Bar models", "title": "Bar models from words", "los": "Objective 1", "sectionAnim": "draw",
   "concept": {"title": "Bars show the structure",
    "points": ["Ben has 5 more sweets than Ali. Draw a bar x for Ali, and the same bar with 5 more for Ben.",
               "Together they have 37, so both bars add up to 37: x + x + 5 = 37, which is 2x + 5 = 37.",
               "The bar model shows the equation. Solving it: 2x = 32, so x = 16. Ali has 16 and Ben has 21."],
    "key": "Draw the bars, then read off the equation",
    "graph": bars([("Ali", ["x"]), ("Ben", ["x", 5])], total="37"),
    "notes": "Equal bars mean equal amounts: that is why both bars start with the same x."},
   "pairs": [
    {"change": "more than.",
     "method": {"title": "More than", "steps": [["Give the smaller amount a bar: x.", "Ali: x. Ben: x + 5"], ["Add the bars and set them equal to the total.", "x + x + 5 = 37"], ["Simplify.", "2x + 5 = 37"]]},
     "ido": {"q": "Ben has 5 more sweets than Ali. Together they have 37. Draw a bar model and write an equation.", "steps": ["Ali: x. Ben: x + 5", "x + x + 5 = 37", "2x + 5 = 37"], "graph": bars([("Ali", ["x"]), ("Ben", ["x", 5])], total="37")},
     "wedo": {"q": "Cara has 8 more stickers than Dev. Together they have 50. Write an equation.", "steps": ["Dev: x. Cara: x + 8", "x + x + 8 = 50", "2x + 8 = 50"]}},
    {"change": "times as many.",
     "method": {"title": "Times as many", "steps": [["The smaller amount is one bar: x.", "Finn: x. Eve: x + x + x"], ["Add all the bars.", "x + 3x = 48"], ["Simplify.", "4x = 48"]]},
     "ido": {"q": "Eve has three times as many marbles as Finn. Together they have 48. Write an equation.", "steps": ["Finn: x. Eve: x + x + x", "x + 3x = 48", "4x = 48"], "graph": bars([("Finn", ["x"]), ("Eve", ["x", "x", "x"])], total="48")},
     "wedo": {"q": "Gus has four times as many cards as Hal. Together they have 65. Write an equation.", "steps": ["Hal: x. Gus: 4x", "x + 4x = 65", "5x = 65"]}},
    {"change": "less than.",
     "method": {"title": "Less than", "steps": [["Give the bigger amount the bar x; the other is shorter.", "Jo: x. Ian: x − 6"], ["Add the bars.", "x + x − 6 = 40"], ["Simplify.", "2x − 6 = 40"]]},
     "ido": {"q": "Ian is 6 years younger than Jo. Their ages add up to 40. Write an equation.", "steps": ["Jo: x. Ian: x − 6", "x + x − 6 = 40", "2x − 6 = 40"], "graph": bmod([("Jo", [(10, "x", A1)]), short("Ian", 6)], brace="40")},
     "wedo": {"q": "Kim has 4 fewer books than Lee. Together they have 30. Write an equation.", "steps": ["Lee: x. Kim: x − 4", "x + x − 4 = 30", "2x − 4 = 30"]}}],
   "cloze": {"text": "In a bar model, equal bars show equal amounts. Write the {unknown} as x, draw a bar for each person, then use the total to write the {equation}. The number of x bars is the {coefficient}.",
             "extra": ["perimeter", "identity", "solution"]},
   "mcqs": [
    {"q": "Mo has 7 more pens than Nia. Together they have 31. Which equation fits?", "opts": ["2x + 7 = 31", "x + 7 = 31", "7x = 31", "2x = 38"], "ans": "A",
     "why": ["✓ x + x + 7 = 31", "Only Mo's bar", "Read 'more' as 'times'", "Added the 7 to the total"], "notes": ""},
    {"q": "Pia has twice as many coins as Raj. Together they have 36. Which equation fits?", "opts": ["3x = 36", "2x = 36", "x + 2 = 36", "2x + 2 = 36"], "ans": "A",
     "why": ["✓ x + 2x = 3x", "Only Pia's bar", "Read 'twice' as '+ 2'", "Mixed 'twice' and '+ 2'"], "notes": ""}],
   "miscons": [
    {"who": "Sol", "task": "Tia has 4 times as many stamps as Uma. Together they have 45. Write an equation.",
     "lines": ["Uma: x. Tia: x + 4", "x + x + 4 = 45", "2x + 4 = 45"], "wrong": 0,
     "why": "'4 times as many' means four equal bars, not one bar and 4 more.",
     "fix": ["Uma: x. Tia: 4x", "x + 4x = 45", "5x = 45, so x = 9"],
     "graph": bars([("Uma", ["x"]), ("Tia", ["x", "x", "x", "x"])], total="45"), "notes": "Check: Uma 9, Tia 36, and 9 + 36 = 45 ✓"}],
   "activity": {"title": "Bar models from words", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. A has x and B has x + 3. Together they have 25. Complete: 2x + □ = 25.", "a": "3"},
       {"q": "Solve 2x + 3 = 25.", "a": "11"},
       {"q": "Ali has x sweets. Ben has 6 more than Ali. Ben has x + □.", "a": "6"},
       {"q": "Cal has x pens. Dee has 3 times as many. How many x bars are in Dee's bar model?", "a": "3"},
       {"q": "Cal and Dee together: x + 3x ≡ □x.", "a": "4"}],
     "yellow": [
       {"q": "Eli has 9 more marbles than Fay. Together they have 41. How many does Fay have?", "a": "16"},
       {"q": "Gil has 5 times as many cards as Hana. Together they have 54. How many does Hana have?", "a": "9"},
       {"q": "Ivy is 7 years younger than Jay. Their ages add up to 39. How old is Jay?", "a": "23"},
       {"q": "Kai has twice as many books as Lou. Together they have 42. How many does Lou have?", "a": "14"},
       {"q": "Max has 4 more than twice as many as Ned. Together they have 37. How many does Ned have?", "a": "11"}],
     "red": [
       {"q": "Oli, Pat and Quin share 70 sweets. Pat has 4 more than Oli and Quin has 6 more than Oli. How many does Oli have?", "a": "20"},
       {"q": "A 60 cm ribbon is cut into two pieces. One piece is 3 times as long as the other. How long is the longer piece?", "a": "45 cm"},
       {"q": "Rae has £12 more than Sam. Tom has twice as much as Sam. Together they have £92. How much does Sam have?", "a": "£20"},
       {"q": "Uri is 3 times as old as Vic. Uri is 18 years older than Vic. How old is Vic?", "a": "9"},
       {"q": "Two numbers add up to 50. Their difference is 14. What is the larger number?", "a": "32"}]},
    "graph": {"tier": "green", **bars([("A", ["x"]), ("B", ["x", 3])], total="25")}},
   "hinge": {"q": "Wes has 3 times as many apples as Xan. Together they have 28. How many does Xan have?", "opts": ["7", "9.3", "14", "21"], "ans": "A", "fs": "30",
    "why": ["✓ 4x = 28, so x = 7", "Used 3x = 28", "Halved 28", "That is Wes's amount"], "notes": ""}},
  {"short": "Solving", "title": "Solving problems with bar models", "los": "Objective 2", "sectionAnim": "solve",
   "concept": {"title": "Solve, then answer the question",
    "points": ["Write the equation from the bar model and solve it: that gives x.",
               "x is often not the answer. Read the question again: it may ask for another person's bar, or a total.",
               "Check by putting your values back into the story."],
    "key": "Find x, then answer the question asked",
    "graph": bars([("Amy", ["x"]), ("Zac", ["x", "x", 5])], total="38"),
    "notes": "Zac has 5 more than twice Amy's: 3x + 5 = 38, x = 11. Zac has 27, not 11."},
   "pairs": [
    {"change": "answering the question.",
     "method": {"title": "Answer the question asked", "steps": [["Write the equation from the bars.", "x + 2x + 5 = 38"], ["Solve it.", "3x = 33, x = 11"], ["Work out what the question asks for.", "Zac: 2 × 11 + 5 = 27"]]},
     "ido": {"q": "Zac has 5 more than twice as many stickers as Amy. Together they have 38. How many does Zac have?", "steps": ["x + 2x + 5 = 38", "3x = 33, x = 11", "Zac: 2 × 11 + 5 = 27"], "graph": bars([("Amy", ["x"]), ("Zac", ["x", "x", 5])], total="38")},
     "wedo": {"q": "Bea has 3 more than three times as many cards as Cy. Together they have 43. How many does Bea have?", "steps": ["x + 3x + 3 = 43", "4x = 40, x = 10", "Bea: 3 × 10 + 3 = 33"]}},
    {"change": "three people.",
     "method": {"title": "Three bars", "steps": [["Give the smallest share x and build the others from it.", "x + (x + 5) + 2x = 65"], ["Solve.", "4x + 5 = 65, so x = 15"], ["Answer the question.", "Fin: 2 × 15 = £30"]]},
     "ido": {"q": "Dan, Eva and Fin share £65. Eva gets £5 more than Dan. Fin gets twice as much as Dan. How much does Fin get?", "steps": ["x + (x + 5) + 2x = 65", "4x + 5 = 65, so x = 15", "Fin: 2 × 15 = £30"], "graph": bars([("Dan", ["x"]), ("Eva", ["x", 5]), ("Fin", ["x", "x"])], total="£65")},
     "wedo": {"q": "Gia, Hal and Ida share 54 sweets. Hal gets 4 more than Gia. Ida gets 3 times as many as Gia. How many does Ida get?", "steps": ["x + (x + 4) + 3x = 54", "5x + 4 = 54, so x = 10", "Ida: 3 × 10 = 30"]}},
    {"change": "a difference.",
     "method": {"title": "Using a difference", "steps": [["The extra bars are the difference.", "4x − x = 27"], ["Solve.", "3x = 27, x = 9"], ["Answer the question.", "Jen: 4 × 9 = £36"]]},
     "ido": {"q": "Jen has 4 times as much money as Ken. Jen has £27 more than Ken. How much does Jen have?", "steps": ["4x − x = 27", "3x = 27, x = 9", "Jen: 4 × 9 = £36"],
             "graph": bmod([("Ken", [(10, "x", A1), (30, "", "none")]), ("Jen", [(10, "x", A1), (30, "£27", A4)])])},
     "wedo": {"q": "Lia is 5 times as old as Mel. Lia is 32 years older than Mel. How old is Lia?", "steps": ["5x − x = 32", "4x = 32, x = 8", "Lia: 5 × 8 = 40"]}}],
   "cloze": {"text": "Use the bar model to write an {equation}, then solve it to find x. Read the question again: the answer may be another bar or a {total}, so x is not always the {solution} to the problem.",
             "extra": ["identity", "perimeter", "coefficient"]},
   "mcqs": [
    {"q": "Nat has twice as many as Oz. Together they have 45. How many does Nat have?", "opts": ["30", "15", "22.5", "43"], "ans": "A",
     "why": ["✓ 3x = 45, x = 15, so Nat has 30", "That is Oz's amount", "Halved 45", "Took 2 from 45"], "notes": ""},
    {"q": "Pat has 6 more than Quin. Together they have 40. How many does Pat have?", "opts": ["23", "17", "34", "20"], "ans": "A",
     "why": ["✓ 2x + 6 = 40, x = 17, so Pat has 23", "That is Quin's amount", "Took 6 from 40 and stopped", "Halved 40"], "notes": ""}],
   "miscons": [
    {"who": "Ravi", "task": "Sara has 3 times as many shells as Tom. Together they have 64. How many does Sara have?",
     "lines": ["x + 3x = 64", "4x = 64", "x = 16, so Sara has 16"], "wrong": 2,
     "why": "x is Tom's amount. Sara's bar is three of Tom's.",
     "fix": ["x = 16, so Tom has 16", "Sara has 3 × 16 = 48"],
     "graph": bars([("Tom", ["x"]), ("Sara", ["x", "x", "x"])], total="64"), "notes": "Check: 16 + 48 = 64 ✓"}],
   "activity": {"title": "Solving problems with bar models", "mins": 7,
    "tiers": {"green": [
       {"q": "Use the diagram. Una has x and Vic has 2x. Together they have 36. Solve 3x = 36.", "a": "12"},
       {"q": "Una has 12. Vic has twice as many. How many does Vic have?", "a": "24"},
       {"q": "Wil has 10 more than Xia. Together they have 50. Solve 2x + 10 = 50 to find Xia's amount.", "a": "20"},
       {"q": "Xia has 20. Wil has 10 more. How many does Wil have?", "a": "30"},
       {"q": "Yan has 4 times as many as Zed. Together they have 35. How many does Zed have?", "a": "7"}],
     "yellow": [
       {"q": "Amy has 3 times as many stickers as Bo. Together they have 52. How many does Amy have?", "a": "39"},
       {"q": "Cy has 8 more than Di. Together they have 46. How many does Cy have?", "a": "27"},
       {"q": "Ed is 9 years older than Flo. Their ages add up to 51. How old is Ed?", "a": "30"},
       {"q": "Gail has 2 more than three times as many as Hugh. Together they have 42. How many does Gail have?", "a": "32"},
       {"q": "Isa has 5 times as much money as Jon. Isa has £36 more than Jon. How much does Isa have?", "a": "£45"}],
     "red": [
       {"q": "Kev, Liz and Mia share 78 sweets. Liz gets 6 more than Kev. Mia gets twice as many as Liz. How many does Mia get?", "a": "42"},
       {"q": "A 100 metre rope is cut into three pieces. The second piece is twice as long as the first. The third is 20 metres longer than the first. How long is the third piece?", "a": "40 metres"},
       {"q": "Ned is 4 times as old as Ola. In 6 years, Ned will be twice as old as Ola. How old is Ola now?", "a": "3"},
       {"q": "Two numbers add up to 75. One is 4 times the other. What is their difference?", "a": "45"},
       {"q": "Ros has twice as many cards as Sid. Ros gives Sid 6 cards, and now they have the same. How many did Ros have at first?", "a": "24"}]},
    "graph": {"tier": "green", **bars([("Una", ["x"]), ("Vic", ["x", "x"])], total="36")}},
   "problem": {"title": "Sharing a prize",
    "context": "Tara, Uma and Vik share a £130 prize. Tara gets twice as much as Uma. Vik gets £10 more than Uma.",
    "question": "Let Uma's share be £x. (a) The bar model gives □x + 10 = 130. What goes in the box? (b) How much does Uma get? (c) How much does Tara get?",
    "think": ["Uma: x. Tara: x, x. Vik: x and 10.", "Count the x bars: x + 2x + x.", "Find x, then double it for Tara."],
    "graph": bars([("Uma", ["x"]), ("Tara", ["x", "x"]), ("Vik", ["x", 10])], total="£130"),
    "answer": ["(a) x + 2x + x + 10 ≡ 4x + 10, so the box is 4.", "(b) 4x = 120, so Uma gets £30.", "(c) Tara gets 2 × 30 = £60 (and Vik £40: 30 + 60 + 40 = 130 ✓)."],
    "notes": "Extension: if Vik gave Tara £5, what fraction of the prize would Tara have?"},
   "hinge": {"q": "Gus has 3 more than twice as many as Ann. Together they have 33. How many does Gus have?", "opts": ["23", "10", "15", "30"], "ans": "A", "fs": "30",
    "why": ["✓ 3x + 3 = 33, x = 10, so Gus has 23", "That is Ann's amount", "Used 2x + 3 = 33", "Took 3 from 33 and stopped"], "notes": ""}}],
 "tiered": {
  "bronze": [
   item("LO1", "Ali has x sweets. Ben has 7 more than Ali. Write an expression for Ben's sweets, and one for the total.", "Ben: x + 7. Total: 2x + 7",
        ["Ali: x", "Ben: x + 7", "Total: x + x + 7 = 2x + 7"],
        tw("Cat has x pens. Dan has 3 times as many. Write an expression for Dan's pens, and one for the total.", "Dan: 3x. Total: 4x", ["Cat: x", "Dan: 3x", "Total: x + 3x = 4x"])),
   item("LO1", "Eli has 4 more marbles than Fin. Together they have 30. Write an equation.", "2x + 4 = 30",
        ["Fin: x. Eli: x + 4", "x + x + 4 = 30", "2x + 4 = 30"],
        tw("Gem has twice as many as Hu. Together they have 27. Write an equation.", "3x = 27", ["Hu: x. Gem: 2x", "x + 2x = 27", "3x = 27"])),
   item("LO1", "Write and solve the equation shown by the bar model.", "2x + 6 = 40, x = 17",
        ["x + x + 6 = 40", "2x + 6 = 40", "2x = 34, x = 17"],
        tw("A bar model shows Kit: x, and Lin: x, x, x. The total is 48. Write and solve the equation.", "4x = 48, x = 12", ["x + 3x = 48", "4x = 48", "x = 12"]), graph=bars([("Ivo", ["x"]), ("Jem", ["x", 6])], total="40")),
   item("LO2", "Mo has 3 times as many cards as Nell. Together they have 36. How many does Nell have?", "9",
        ["x + 3x = 36", "4x = 36", "Nell: x = 9"],
        tw("Oli has 4 times as many as Pam. Together they have 45. How many does Pam have?", "9", ["5x = 45", "x = 9", "Pam: 9"])),
   item("LO2", "Quin has 5 more than Ria. Together they have 33. How many does Quin have?", "19",
        ["2x + 5 = 33", "2x = 28, x = 14", "Quin: 14 + 5 = 19"],
        tw("Sam has 9 more than Tia. Together they have 41. How many does Sam have?", "25", ["2x + 9 = 41", "x = 16", "Sam: 16 + 9 = 25"]))],
  "silver": [
   item("LO1", "Uma is 5 years younger than Val. Their ages add up to 47. Write an equation.", "2x − 5 = 47",
        ["Val: x. Uma: x − 5", "x + x − 5 = 47", "2x − 5 = 47"],
        tw("Wyn has 3 fewer than Xan. Together they have 29. Write an equation.", "2x − 3 = 29", ["Xan: x. Wyn: x − 3", "x + x − 3 = 29", "2x − 3 = 29"])),
   item("LO1", "Yas has 2 more than three times as many as Zak. Together they have 46. Write an equation.", "4x + 2 = 46",
        ["Zak: x. Yas: 3x + 2", "x + 3x + 2 = 46", "4x + 2 = 46"],
        tw("Abe has 1 more than twice as many as Bea. Together they have 31. Write an equation.", "3x + 1 = 31", ["Bea: x. Abe: 2x + 1", "x + 2x + 1 = 31", "3x + 1 = 31"])),
   item("LO2", "Cal has 6 more than twice as many as Dee. Together they have 51. How many does Cal have?", "36",
        ["x + 2x + 6 = 51", "3x = 45, x = 15", "Cal: 2 × 15 + 6 = 36"],
        tw("Eve has 4 more than three times as many as Fay. Together they have 64. How many does Eve have?", "49", ["4x + 4 = 64", "x = 15", "Eve: 3 × 15 + 4 = 49"])),
   item("LO2", "Gil has 6 times as much money as Han. Gil has £45 more than Han. How much does Gil have?", "£54",
        ["6x − x = 45", "5x = 45, x = 9", "Gil: 6 × 9 = £54"],
        tw("Ida has 3 times as much money as Jo. Ida has £26 more than Jo. How much does Ida have?", "£39", ["2x = 26", "x = 13", "Ida: 3 × 13 = £39"])),
   item("LO2", "Kay, Lou and Max share 73 sweets. Lou gets 5 more than Kay. Max gets twice as many as Kay. How many does Max get?", "34",
        ["x + (x + 5) + 2x = 73", "4x + 5 = 73, x = 17", "Max: 2 × 17 = 34"],
        tw("Ned, Oz and Pia share 52 sweets. Oz gets 2 more than Ned. Pia gets 3 times as many as Ned. How many does Pia get?", "30", ["5x + 2 = 52", "x = 10", "Pia: 30"]))],
  "gold": [
   item("LO1", "Rex has twice as many as Sky. Sky has 4 more than Taj. Together the three have 48. Write an equation.", "4x + 12 = 48",
        ["Taj: x. Sky: x + 4. Rex: 2x + 8", "x + x + 4 + 2x + 8 = 48", "4x + 12 = 48"],
        tw("Uli has 3 times as many as Vee. Vee has 2 fewer than Wes. Together the three have 62. Write an equation.", "5x − 8 = 62", ["Wes: x. Vee: x − 2. Uli: 3x − 6", "x + x − 2 + 3x − 6 = 62", "5x − 8 = 62"])),
   item("LO1", "Two numbers add up to 60. Their difference is 12. Write an equation and find the smaller number.", "2x + 12 = 60, smaller number 24",
        ["Smaller: x. Larger: x + 12", "2x + 12 = 60", "x = 24"],
        tw("Two numbers add up to 45. Their difference is 7. Find the smaller number.", "19", ["2x + 7 = 45", "2x = 38", "x = 19"])),
   item("LO2", "Xia is 5 times as old as Yuri. In 4 years, Xia will be 3 times as old as Yuri. How old is Xia now?", "20",
        ["5x + 4 = 3(x + 4)", "5x + 4 = 3x + 12, so 2x = 8, x = 4", "Xia: 5 × 4 = 20"],
        tw("Zoe is 4 times as old as Al. In 5 years, Zoe will be 3 times as old as Al. How old is Zoe now?", "40", ["4x + 5 = 3x + 15", "x = 10", "Zoe: 40"])),
   item("LO2", "Bob has 3 times as many marbles as Cas. Bob gives Cas 10 marbles, and now they have the same. How many did Bob have at first?", "30",
        ["3x − 10 = x + 10", "2x = 20, x = 10", "Bob: 3 × 10 = 30"],
        tw("Dot has 5 times as many marbles as Eli. Dot gives Eli 16, and now they have the same. How many did Dot have at first?", "40", ["5x − 16 = x + 16", "4x = 32, x = 8", "Dot: 40"])),
   item("LO2", "A rectangle's length is 3 times its width. Its perimeter is 48 cm. Use a bar model to find the length.", "18 cm",
        ["Perimeter: w + 3w + w + 3w = 8w", "8w = 48, w = 6", "Length: 3 × 6 = 18 cm"],
        tw("A rectangle's length is 5 cm more than its width. Its perimeter is 50 cm. Find the length.", "15 cm", ["4w + 10 = 50", "w = 10", "Length: 15 cm"]))]},
 "exitWritten": True,
 "exitA": [{"q": "Ali has 3 times as many sweets as Ben. Together they have 44. Write an equation.", "a": "4x = 44"},
           {"q": "Cat has 7 more than Dan. Together they have 39. How many does Cat have?", "a": "23"}],
 "exitB": [{"q": "Eve has 4 times as many as Fay. Together they have 55. Write an equation.", "a": "5x = 55"},
           {"q": "Gus has 9 more than Hal. Together they have 47. How many does Gus have?", "a": "28"}],
 "plenary": {"q": "Why is x not always the answer to the question?",
   "follow": "Next lesson: equating linear expressions.",
   "graph": bars([("Amy", ["x"]), ("Zac", ["x", "x", 5])], total="38"),
   "notes": "x is the size of one bar. The question may ask about a different person, a bigger bar or a total, so finish by working that out."},
}
save(Ld, "u2-l4")
