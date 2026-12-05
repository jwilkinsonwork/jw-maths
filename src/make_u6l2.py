# Builds u6-l2.json: Year 8 Unit 6 Lesson 2, Equivalence
import json, re
SUP, SUB = "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"
def fr(n, d): return "".join(SUP[int(c)] for c in str(n)) + "⁄" + "".join(SUB[int(c)] for c in str(d))
COLS = ["accent1", "accent3", "accent2", "accent4"]
def bar(parts, names=None, txt=None, right=None, brace=None, top=None, dots=False, units=None):
    b = {"rows": [{"label": (names[i] if names else ""), "n": n, "color": COLS[i % 4], **({"txt": txt[i]} if txt else {}), **({"right": right[i]} if right else {})} for i, n in enumerate(parts)]}
    if brace: b["brace"] = brace
    if top: b["top"] = top
    if dots: b["dots"] = True
    if units: b["units"] = units
    return {"bar": b}
def rtab(heads, rows, arrows=None): return {"rtab": {"heads": heads, "rows": rows, **({"arrows": arrows} if arrows else {})}}
def dnl(rows, hide=None, hl=None, arrows=None):
    o = {"rows": [{"label": l, "vals": v} for l, v in rows]}
    if hide: o["hide"] = hide
    if hl is not None: o["hl"] = hl
    if arrows: o["arrows"] = arrows
    return {"dnl": o}
def ar(f, t, x): return {"from": f, "to": t, "t": x}

L = {
 "id": "U6-L2", "unit": "Year 8 · Ratio review", "title": "Equivalence",
 "objectives": [
  {"n": "1", "short": "Simplify ratios", "head": "Write a ratio in its simplest form",
   "text": "I can simplify a ratio by dividing every part by the same number, including ratios with three parts and ratios with different units.",
   "pos": "Be able to simplify ratios", "cycle": "Part 1"},
  {"n": "2", "short": "Equivalent ratios", "head": "Find and compare equivalent ratios",
   "text": "I can use bar models, ratio tables and double number lines to find equivalent ratios and to decide whether two ratios are the same.",
   "pos": "Understand that ratios can be represented in different ways and how different representations support comparison of ratios; experience reasoning using part-part bar models", "cycle": "Part 2"}],
 "timing": [["0–5", "Do Now"], ["5–9", "Key words and explore"], ["9–24", "Part 1: simplify ratios"], ["24–39", "Part 2: equivalent ratios (with problem solving)"], ["39–54", "Tiered practice"], ["54–58", "Exit ticket A and self-mark"], ["58–60", "Plenary"]],
 "pace": {"donow": [0, 5], "obj": [5, 6], "kw": [6, 8], "explore": [8, 9], "p1": [9, 24], "p2": [24, 39], "tier": [39, 54], "exit": [54, 58], "plen": [58, 60]},
 "resources": "Exit ticket B slips.",
 "prereq": [
  {"title": "Highest common factor", "remind": "The biggest number that divides into both numbers exactly.", "eg": "HCF of 12 and 18 is 6"},
  {"title": "Converting units", "remind": "Make both amounts the same unit before comparing them.", "eg": "2 m = 200 cm, 1.5 kg = 1500 g"},
  {"title": "Equivalent fractions", "remind": "Multiply or divide the top and the bottom by the same number.", "eg": f"{fr(2, 3)} = {fr(8, 12)} (both × 4)"}],
 "explore": {"title": "the ratio stretcher",
  "intro": "Choose a ratio and how many groups of it. Watch the bar model, the ratio table and the double number line grow together.",
  "prompts": ["Make 2 : 3 with 4 groups. What is the ratio now? Where can you see the 4 in the table and on the number line?",
              "Make 4 : 6 with 1 group. Why does the simplest form say 2 : 3?",
              "Find two different starting ratios that both make 12 : 18.",
              "Why are the marks on the double number line evenly spaced?"]},
 "keywords": [
  {"word": "Equivalent ratios", "meaning": "Ratios that compare the parts in the same way, so they describe the same mix.", "eg": "2 : 3 = 4 : 6 = 10 : 15", "match": "Ratios that describe exactly the same mix.",
   "tr": {"ar": "نسب متكافئة", "bn": "সমতুল্য অনুপাত", "zh": "等价比", "fr": "Rapports équivalents", "pl": "Stosunki równoważne", "pt": "Razões equivalentes", "ro": "Rapoarte echivalente", "es": "Razones equivalentes", "tr": "Denk oranlar", "uk": "Рівні відношення", "ur": "مساوی نسبتیں"}},
  {"word": "Simplify", "meaning": "Divide every part of a ratio by the same number to make the numbers smaller.", "eg": "12 : 18 → 6 : 9 (both ÷ 2)", "match": "Divide every part by the same number.",
   "tr": {"ar": "تبسيط", "bn": "সরল করা", "zh": "化简", "fr": "Simplifier", "pl": "Upraszczać", "pt": "Simplificar", "ro": "A simplifica", "es": "Simplificar", "tr": "Sadeleştirmek", "uk": "Спрощувати", "ur": "سادہ کرنا"}},
  {"word": "Simplest form", "meaning": "A ratio of whole numbers that has no common factor other than 1, so it can't be simplified any more.", "eg": "12 : 18 in its simplest form is 2 : 3", "match": "Whole numbers with no common factor left.",
   "tr": {"ar": "أبسط صورة", "bn": "সরলতম রূপ", "zh": "最简形式", "fr": "Forme la plus simple", "pl": "Najprostsza postać", "pt": "Forma mais simples", "ro": "Forma cea mai simplă", "es": "Forma más simple", "tr": "En sade biçim", "uk": "Найпростіший вигляд", "ur": "سادہ ترین شکل"}},
  {"word": "Ratio table", "meaning": "A table where every row is the same ratio. Multiply or divide a whole row to get the next one.", "eg": "2 : 3 → 4 : 6 → 6 : 9", "match": "A table where every row is the same ratio.",
   "tr": {"ar": "جدول النسب", "bn": "অনুপাত সারণি", "zh": "比例表", "fr": "Tableau de rapports", "pl": "Tabela proporcji", "pt": "Tabela de razões", "ro": "Tabel de rapoarte", "es": "Tabla de razones", "tr": "Oran tablosu", "uk": "Таблиця відношень", "ur": "نسبت جدول"}},
  {"word": "Double number line", "meaning": "Two number lines lined up, one for each quantity, so the numbers that go together sit opposite each other.", "eg": "flour 0, 200, 400 lined up with sugar 0, 50, 100", "match": "Two lined-up number lines showing values that go together.",
   "tr": {"ar": "خط الأعداد المزدوج", "bn": "দ্বৈত সংখ্যারেখা", "zh": "双数轴", "fr": "Double droite numérique", "pl": "Podwójna oś liczbowa", "pt": "Reta numérica dupla", "ro": "Axă numerică dublă", "es": "Recta numérica doble", "tr": "Çift sayı doğrusu", "uk": "Подвійна числова пряма", "ur": "دوہری عددی لکیر"}}],
 "doNow": [
  {"tag": "YESTERDAY · U6 L1 Parts and wholes", "q": "Red : blue = 3 : 7. What fraction of the counters are red?", "a": "3 + 7 = 10 parts, so red is 3/10"},
  {"tag": "LAST WEEK · U5 L6 Rounding to one significant figure", "q": "Round 7,482 to 1 significant figure. Then round 0.0386 to 1 significant figure.", "a": "7,000 and 0.04"},
  {"tag": "LAST MONTH · U4 L6 Linear graphs", "q": "Which set of points lies on a straight line? A: (1, 3), (2, 5), (3, 7)   B: (1, 1), (2, 4), (3, 9)", "a": "A: y goes up by 2 every time x goes up by 1"},
  {"tag": "LAST YEAR · Y7 U6 L10 Perimeter inequalities", "q": "A square has sides of x cm. Its perimeter is more than 20 cm. Write an inequality for x.", "a": "4x > 20, so x > 5"}],
 "work": {"dn0": True, "dn3": True},
 "cycles": [
  {"short": "Simplify ratios", "title": "Write a ratio in its simplest form", "los": "Objective 1", "sectionAnim": "simplify",
   "concept": {"title": "Same mix, smaller numbers",
    "points": ["Dividing every part of a ratio by the same number keeps the mix the same. 12 : 18 is 6 : 9 is 2 : 3.",
               "Divide by the highest common factor (HCF) to get to the simplest form in one step. The HCF of 12 and 18 is 6.",
               "Simplest form: whole numbers with no common factor except 1. Make the units the same before you simplify."],
    "key": "Divide every part by the same number. The simplest form has no common factor left.",
    "graph": rtab(["Red", "Blue"], [[12, 18], [6, 9], [2, 3]], [ar(0, 1, "÷ 2"), ar(1, 2, "÷ 3")]),
    "notes": "Ask: why can't we just take 10 off both parts? (Try it: 12 : 18 → 2 : 8 is a very different mix.)"},
   "pairs": [
    {"change": "the order of the parts, and a different HCF.",
     "method": {"title": "Simplify a ratio", "steps": [["Find the highest common factor of the parts.", "HCF of 12 and 18 is 6"], ["Divide every part by the HCF.", "12 ÷ 6 = 2, 18 ÷ 6 = 3"], ["Check: no common factor is left.", "2 : 3 ✓"]]},
     "ido": {"q": "Write 12 : 18 in its simplest form.", "steps": ["HCF of 12 and 18 is 6", "12 ÷ 6 = 2 and 18 ÷ 6 = 3", "2 : 3"], "graph": bar([12, 18], ["Red", "Blue"], dots=True)},
     "wedo": {"q": "Write 35 : 20 in its simplest form.", "steps": ["HCF of 35 and 20 is 5", "35 ÷ 5 = 7 and 20 ÷ 5 = 4", "7 : 4"]}},
    {"change": "a different HCF, and the biggest part in a different place.",
     "method": {"title": "Simplify a three-part ratio", "steps": [["Find a number that divides into every part.", "3 divides 6, 9 and 15"], ["Divide every part by it.", "2 : 3 : 5"], ["Check: no number except 1 divides into all of them.", "2 : 3 : 5 ✓"]]},
     "ido": {"q": "Write 6 : 9 : 15 in its simplest form.", "steps": ["3 divides 6, 9 and 15", "6 ÷ 3 = 2, 9 ÷ 3 = 3, 15 ÷ 3 = 5", "2 : 3 : 5"], "graph": bar([6, 9, 15], ["A", "B", "C"])},
     "wedo": {"q": "Write 20 : 8 : 12 in its simplest form.", "steps": ["4 divides 20, 8 and 12", "20 ÷ 4 = 5, 8 ÷ 4 = 2, 12 ÷ 4 = 3", "5 : 2 : 3"]}},
    {"change": "mass instead of length, and the bigger unit first.",
     "method": {"title": "Ratios with different units", "steps": [["Write both amounts in the same unit.", "2 m = 200 cm"], ["Leave the units out of the ratio.", "40 : 200"], ["Simplify.", "÷ 40: 1 : 5"]]},
     "ido": {"q": "Write 40 cm : 2 m in its simplest form.", "steps": ["2 m = 200 cm", "40 : 200", "HCF 40: 1 : 5"]},
     "wedo": {"q": "Write 3 kg : 600 g in its simplest form.", "steps": ["3 kg = 3000 g", "3000 : 600", "HCF 600: 5 : 1"]}}],
   "cloze": {"text": "To simplify a ratio, {divide} every part by the same number. Dividing by the {highest} common factor gives the {simplest} form in one step. Before you simplify, both amounts must be in the same {units}.",
             "extra": ["add", "lowest", "fraction"]},
   "mcqs": [
    {"q": "Write 24 : 36 in its simplest form.", "opts": ["12 : 18", "2 : 3", "4 : 6", "3 : 2"], "ans": "B",
     "why": ["Equivalent, but 12 and 18 still share 6", "✓ HCF 12: 24 ÷ 12 = 2, 36 ÷ 12 = 3", "Equivalent, but 4 and 6 still share 2", "The order is swapped"], "notes": "A/C: stopped too early. D: order."},
    {"q": "Which ratio is already in its simplest form?", "opts": ["8 : 12", "9 : 15", "7 : 10", "14 : 21"], "ans": "C",
     "why": ["Both divide by 4", "Both divide by 3", "✓ 7 and 10 have no common factor except 1", "Both divide by 7"], "notes": "D catches students who only check 2, 3 and 5."}],
   "miscons": [
    {"who": "Leo", "task": "Write 50 cm : 2 m in its simplest form.",
     "lines": ["50 cm : 2 m", "the numbers are 50 and 2", "both ÷ 2: 25 : 1", "so the ratio is 25 : 1"], "wrong": 1,
     "why": "Leo used the numbers without making the units the same. 2 m is 200 cm, so the ratio is 50 : 200.",
     "fix": ["2 m = 200 cm", "50 : 200", "both ÷ 50: 1 : 4"],
     "notes": "Ask: which is longer, 50 cm or 2 m? Does 25 : 1 say that?"}],
   "activity": {"title": "Simplify ratios", "mins": 7,
    "tiers": {"green": [
       {"q": "Write 6 : 10 in its simplest form. (Both numbers are in the 2 times table.)", "a": "3 : 5"},
       {"q": "Write 18 : 24 in its simplest form.", "a": "HCF 6: 3 : 4"},
       {"q": "Write 12 : 8 : 20 in its simplest form.", "a": "HCF 4: 3 : 2 : 5"}],
     "yellow": [
       {"q": "Write 45 : 60 in its simplest form.", "a": "HCF 15: 3 : 4"},
       {"q": "Write 80 cm : 2 m in its simplest form.", "a": "80 : 200, HCF 40: 2 : 5"},
       {"q": "Write 36 : 24 : 60 in its simplest form.", "a": "HCF 12: 3 : 2 : 5"}],
     "red": [
       {"q": "Jo says 15 : 25 in its simplest form is 3 : 5. Ali says it is 6 : 10. Who is right?", "a": "Jo. 6 : 10 is equivalent, but 6 and 10 still share 2"},
       {"q": "Write 1.5 : 4 in its simplest form, using whole numbers.", "a": "× 2: 3 : 8"},
       {"q": "A ratio simplifies to 2 : 3. The first part is 14. What is the second part?", "a": "14 ÷ 2 = 7, so the ratio was × 7: 3 × 7 = 21"}]},
    "graph": {"tier": "green", **rtab(["First", "Second"], [[6, 10], ["?", "?"]], [ar(0, 1, "÷ 2")])}},
   "hinge": {"q": "What is 60 : 45 in its simplest form?", "opts": ["12 : 9", "4 : 3", "3 : 4", "20 : 15"], "ans": "B", "fs": "28",
    "why": ["Equivalent, but 12 and 9 still share 3", "✓ HCF 15: 60 ÷ 15 = 4, 45 ÷ 15 = 3", "The order is swapped: 60 is the first part", "Equivalent, but 20 and 15 still share 5"],
    "notes": "A/D: stopped too early, so check with the HCF. C: order. If many choose A or D, model finding the HCF before moving on."}},
  {"short": "Equivalent ratios", "title": "Find and compare equivalent ratios", "los": "Objective 2", "sectionAnim": "equiv",
   "concept": {"title": "Three ways to see the same ratio",
    "points": ["Multiply every part by the same number to make an equivalent ratio: 3 : 1 = 6 : 2 = 9 : 3.",
               "A bar model, a ratio table and a double number line all show it. On a double number line, the numbers that go together sit opposite each other.",
               "Two ratios are equivalent if they have the same simplest form, or if you can multiply one to get the other."],
    "key": "Equivalent ratios multiply (or divide) every part by the same number. Never add or take away.",
    "graph": dnl([["Flour (g)", [0, 150, 300, 450, 600]], ["Sugar (g)", [0, 50, 100, 150, 200]]], hl=2),
    "notes": "Ask: on the double number line, what goes with 750 g of flour? How did you know?"},
   "pairs": [
    {"change": "a different ratio, and the second part given instead of the first.",
     "method": {"title": "Use a bar model", "steps": [["Draw the bar model and put the amount you know on its parts.", "2 boxes = 8"], ["Find one box.", "8 ÷ 2 = 4"], ["Fill every box and read off the other part.", "5 × 4 = 20"]]},
     "ido": {"q": "Red : blue = 2 : 5. There are 8 red counters. How many blue counters are there?", "steps": ["2 parts = 8", "1 part = 4", "Blue: 5 × 4 = 20, so 2 : 5 = 8 : 20"], "graph": bar([2, 5], ["Red", "Blue"], right=["8", "?"])},
     "wedo": {"q": "Boys : girls = 3 : 4. There are 20 girls. How many boys are there?", "steps": ["4 parts = 20", "1 part = 5", "Boys: 3 × 5 = 15, so 3 : 4 = 15 : 20"], "graph": bar([3, 4], ["Boys", "Girls"], right=["?", "20"])}},
    {"change": "a different recipe, and a multiplier that isn't a whole number of the first row.",
     "method": {"title": "Use a ratio table", "steps": [["Write the ratio you know in the first row.", "200 : 50"], ["Make a row that's easy to scale.", "÷ 2: 100 : 25"], ["Multiply that row to reach the amount you need.", "× 7: 700 : 175"]]},
     "ido": {"q": "A recipe uses 200 g of flour for every 50 g of butter. How much butter goes with 700 g of flour?", "steps": ["200 : 50", "÷ 2: 100 : 25", "× 7: 700 : 175, so 175 g of butter"], "graph": rtab(["Flour (g)", "Butter (g)"], [[200, 50], [100, 25], [700, "?"]], [ar(0, 1, "÷ 2"), ar(1, 2, "× 7")])},
     "wedo": {"q": "Rice is cooked with 4 cups of rice for every 6 cups of water. How much water goes with 10 cups of rice?", "steps": ["4 : 6", "÷ 2: 2 : 3", "× 5: 10 : 15, so 15 cups of water"], "graph": rtab(["Rice (cups)", "Water (cups)"], [[4, 6], ["", ""], [10, "?"]])}},
    {"change": "ratios that turn out to be the same, and simplifying instead of scaling.",
     "method": {"title": "Are two ratios equivalent?", "steps": [["Scale one ratio so a part matches the other ratio, or simplify both.", "3 : 5 × 3 = 9 : 15"], ["Compare the other part.", "15 white against 16 white"], ["Same: equivalent. Different: not equivalent.", "Not the same shade"]]},
     "ido": {"q": "Paint A is blue : white = 3 : 5. Paint B is blue : white = 9 : 16. Are they the same shade?", "steps": ["3 : 5 × 3 = 9 : 15", "B has 9 blue but 16 white, not 15", "Not equivalent: B is a little lighter"], "graph": dnl([["Blue", [0, 3, 6, 9]], ["White", [0, 5, 10, 15]]], hl=3)},
     "wedo": {"q": "Squash A is squash : water = 4 : 10. Squash B is 6 : 15. Are they the same strength?", "steps": ["4 : 10 in its simplest form is 2 : 5", "6 : 15 in its simplest form is 2 : 5", "Equivalent: the same strength"]}}],
   "cloze": {"text": "2 : 5 and 8 : 20 are {equivalent} ratios because both parts were multiplied by {4}. In a ratio {table}, every row is the same ratio. To check if two ratios are equivalent, write both in their {simplest} form.",
             "extra": ["add", "different", "double"]},
   "mcqs": [
    {"q": "Which ratio is equivalent to 4 : 7?", "opts": ["8 : 11", "12 : 21", "7 : 4", "16 : 21"], "ans": "B",
     "why": ["That adds 4 to each part", "✓ Both parts × 3", "The order is swapped", "4 × 4 = 16, but 7 × 3 = 21: not the same multiplier"], "notes": "A: additive thinking. D: different multipliers."},
    {"q": "Blue : yellow = 3 : 8. There are 24 yellow. How many blue are there?", "opts": ["9", "64", "19", "72"], "ans": "A",
     "why": ["✓ 8 parts = 24, so 1 part = 3 and blue = 3 × 3", "That's 24 × 8 ÷ 3: the 3 and the 8 are the wrong way round", "That takes away 5 (the difference in the ratio): ratios multiply, they don't subtract", "That's 3 × 24: 24 is the yellow, not one part"], "notes": "C is additive thinking. D treats 24 as one part."}],
   "miscons": [
    {"who": "Mia", "task": "Paint is mixed with 2 tins of red to 3 tins of white. Mia has 9 tins of white. How many tins of red does she need?",
     "lines": ["red : white = 2 : 3", "9 white is 6 more than 3", "so add 6 to the red too: 2 + 6 = 8", "red : white = 8 : 9, so 8 tins of red"], "wrong": 2,
     "why": "Mia added the same number to both parts. Equivalent ratios multiply both parts by the same number: 9 white is 3 × 3, so the red is 2 × 3.",
     "fix": ["9 white is 3 times 3", "so multiply the red by 3 too: 2 × 3 = 6", "red : white = 6 : 9, so 6 tins of red"],
     "notes": "Ask: would 8 : 9 be the same colour as 2 : 3? Which has more red for each white?"}],
   "activity": {"title": "Equivalent ratios", "mins": 7,
    "tiers": {"green": [
       {"q": "Red : blue = 2 : 3. Complete the equivalent ratios: 4 : ? and 6 : ?", "a": "4 : 6 and 6 : 9"},
       {"q": "Red : blue = 1 : 4. There are 5 red counters. How many blue counters are there?", "a": "5 × 4 = 20"},
       {"q": "Flour : sugar = 4 : 1. Use the double number line. How much flour goes with 30 g of sugar?", "a": "4 × 30 = 120 g"}],
     "yellow": [
       {"q": "Boys : girls = 5 : 3. There are 25 boys. How many girls are there?", "a": "5 parts = 25, so 1 part = 5. Girls: 3 × 5 = 15"},
       {"q": "Complete: 4 : 9 = 36 : ?", "a": "× 9: 81"},
       {"q": "Is 15 : 24 equivalent to 25 : 40? Write 15 : 24 in its simplest form.", "a": "Yes: both are 5 : 8"}],
     "red": [
       {"q": "Paint A is blue : white = 2 : 5. Paint B is blue : white = 3 : 7. Which paint is darker (more blue for the amount of white)?", "a": "Scale both to 35 white: A is 14 : 35, B is 15 : 35. Paint B"},
       {"q": "A recipe for 4 people uses 300 g of pasta. How much pasta is needed for 10 people?", "a": "4 : 300 → 2 : 150 → 10 : 750, so 750 g"},
       {"q": "Red : blue = 3 : 5. There are 12 more blue counters than red. How many red counters are there?", "a": "The difference is 2 parts = 12, so 1 part = 6. Red: 3 × 6 = 18"}]},
    "graph": {"tier": "green", **dnl([["Flour (g)", [0, 40, 80, 120]], ["Sugar (g)", [0, 10, 20, 30]]], hide=[[0, 3]])}},
   "problem": {"title": "Pancakes for everyone",
    "context": "A pancake recipe for 4 people uses 120 g of flour, 2 eggs and 300 ml of milk. Kai has 6 eggs, 500 g of flour and plenty of milk.",
    "question": "(a) What is the largest number of people Kai can make pancakes for? (b) How much milk will he need?",
    "think": ["Which ingredient will run out first? Check the eggs and the flour.", "Use a ratio table: people, flour, eggs, milk on every row.", "How many people does 500 g of flour feed? Is that more or fewer than the eggs allow?"],
    "graph": rtab(["People", "Flour (g)", "Eggs", "Milk (ml)"], [[4, 120, 2, 300], ["?", "?", 6, "?"]]),
    "answer": ["Eggs: 6 is 3 × 2, so the eggs make enough for 3 × 4 = 12 people, using 3 × 120 = 360 g of flour (he has 500 g, so that's fine).",
               "Flour alone would feed more: 500 g is about 4 times 120 g, so about 16 people, but the eggs run out first.",
               "(a) 12 people. (b) 3 × 300 = 900 ml of milk."],
    "notes": "Many will scale the flour first (500 ÷ 120) and get stuck. Push: which ingredient limits you? A ratio table with a row for 12 people makes it clear."},
   "hinge": {"q": "Which ratio is NOT equivalent to 6 : 8?", "opts": ["3 : 4", "9 : 12", "12 : 16", "8 : 10"], "ans": "D", "fs": "28",
    "why": ["÷ 2, so equivalent", "× 1.5, so equivalent", "× 2, so equivalent", "✓ 8 : 10 adds 2 to each part: 4 : 5 is a different mix"],
    "notes": "Students who pick B think a ratio can only be scaled by whole numbers: 6 : 8 = 3 : 4 = 9 : 12."}}],
 "tiered": {
  "bronze": [["LO1", "Write 14 : 21 in its simplest form.", "2 : 3"],
             ["LO1", "Write 40 : 25 in its simplest form.", "8 : 5"],
             ["LO2", "Complete: 1 : 3 = 5 : ?", "15"],
             ["LO2", "Use ratio table 1. Fill in the two missing numbers.", "6 and 8"],
             ["LO1", "Write 10 : 15 : 25 in its simplest form.", "2 : 3 : 5"]],
  "silver": [["LO1", "Write 300 g : 1.2 kg in its simplest form.", "300 : 1200 = 1 : 4"],
             ["LO2", "Boys : girls = 7 : 4. There are 28 girls. How many boys are there?", "1 part = 7, boys 49"],
             ["LO2", "Are 16 : 28 and 20 : 35 equivalent? Explain.", "Yes: both simplify to 4 : 7"],
             ["LO1", "Write 2.5 : 4 in its simplest form.", "× 2: 5 : 8"],
             ["LO2", "A map uses 2 cm for every 5 km. How far is 7 cm on the map?", "1 cm = 2.5 km, so 17.5 km"]],
  "gold": [["LO1", "Write 45 minutes : 2 hours in its simplest form.", "45 : 120 = 3 : 8"],
           ["LO2", "Paint A is blue : white = 3 : 4. Paint B is blue : white = 5 : 7. Which has more blue for the amount of white?", "A is 21 : 28, B is 20 : 28. Paint A"],
           ["LO1", "x : 12 simplifies to 3 : 4. Find x.", "12 ÷ 4 = 3, so x = 3 × 3 = 9"],
           ["LO2", "Cats : dogs = 3 : 5. 6 more cats arrive and now there are as many cats as dogs. How many dogs are there?", "The difference is 2 parts = 6, so 1 part = 3: 15 dogs"],
           ["LO1", "Write 1 : 2.5 : 4 in its simplest form.", "× 2: 2 : 5 : 8"]]},
 "exitA": [{"q": "Write 36 : 54 in its simplest form.", "a": "HCF 18: 2 : 3"},
           {"q": "Red : blue = 4 : 9. There are 36 blue counters. How many red counters are there?", "a": "9 parts = 36, so 1 part = 4. Red: 16"}],
 "exitB": [{"q": "Write 48 : 60 in its simplest form.", "a": "HCF 12: 4 : 5"},
           {"q": "Red : blue = 3 : 8. There are 40 blue counters. How many red counters are there?", "a": "8 parts = 40, so 1 part = 5. Red: 15"}],
 "plenary": {"q": "Ratio A is 6 : 15. Ratio B is 10 : 25. Are they equivalent? Show it two ways.",
   "follow": "Next lesson: sharing in a ratio. £35 is shared in the ratio 2 : 5. Who gets what?",
   "graph": rtab(["First", "Second"], [[6, 15], [2, 5], [10, 25]], [ar(0, 1, "÷ 3"), ar(1, 2, "× 5")]),
   "notes": "Simplest form: both are 2 : 5. Ratio table: 6 : 15 ÷ 3 = 2 : 5, × 5 = 10 : 25. Ask: which way was quicker for you?"},
}
def fix(x):
    if isinstance(x, str): return re.sub(r"(?<![\d.,/])(\d+)/(\d+)(?![\d/])", lambda m: fr(m.group(1), m.group(2)), x)
    if isinstance(x, list): return [fix(y) for y in x]
    if isinstance(x, dict): return {k: (v if k in ("tag", "lines", "fix") else fix(v)) for k, v in x.items()}
    return x
L = fix(L)
json.dump(L, open("/home/claude/web/u6-l2.json", "w"), ensure_ascii=False, indent=1)
print("ok", sum(len(c["pairs"]) for c in L["cycles"]), "pairs")
