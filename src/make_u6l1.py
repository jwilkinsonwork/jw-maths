# Builds u6-l1.json: Year 8 Unit 6 Lesson 1, Parts and wholes
import json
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
def whole(parts, top=None, label="", txt=None):
    return {"bar": {"rows": [{"label": label, "segs": [{"n": n, "color": COLS[i % 4], **({"txt": txt[i]} if txt else {})} for i, n in enumerate(parts)]}], **({"top": top} if top else {})}}

L = {
 "id": "U6-L1", "unit": "Year 8 · Ratio review", "title": "Parts and wholes",
 "objectives": [
  {"n": "1", "short": "Ratio, parts and the whole", "head": "Use ratio to compare parts",
   "text": "I can use a ratio to describe how parts compare with each other and how many parts make the whole, and explain how a ratio is different from a fraction or a percentage.",
   "pos": "Understand how ratios express relationships between parts and wholes; understand how ratios are similar to and different from other proportional descriptors, such as percentages and fractions", "cycle": "Part 1"},
  {"n": "2", "short": "Ratio to fractions", "head": "Turn a ratio into fractions",
   "text": "I can turn a ratio into fraction statements: the fraction of the whole that each part is, and one part as a fraction of another.",
   "pos": "Be able to use ratio statements to produce fractional statements", "cycle": "Part 2"}],
 "timing": [["0–5", "Do Now"], ["5–9", "Key words and explore"], ["9–24", "Part 1: ratio, parts and the whole"], ["24–39", "Part 2: turn a ratio into fractions (with problem solving)"], ["39–54", "Tiered practice"], ["54–58", "Exit ticket A and self-mark"], ["58–60", "Plenary"]],
 "pace": {"donow": [0, 5], "obj": [5, 6], "kw": [6, 8], "explore": [8, 9], "p1": [9, 24], "p2": [24, 39], "tier": [39, 54], "exit": [54, 58], "plen": [58, 60]},
 "resources": "Exit ticket B slips. Optional: counters in two colours.",
 "prereq": [
  {"title": "A fraction of a whole", "remind": "The bottom number is how many equal parts make the whole; the top number is how many of them you mean.", "eg": f"3 of 8 equal parts is {fr(3, 8)}"},
  {"title": "Simplifying fractions", "remind": "Divide the top and the bottom by the same number.", "eg": f"{fr(6, 10)} = {fr(3, 5)} (both ÷ 2)"},
  {"title": "Fractions as percentages", "remind": "Make the bottom 100, or use ones you know.", "eg": f"{fr(1, 4)} = 25%, {fr(2, 5)} = 40%"}],
 "explore": {"title": "the ratio builder",
  "intro": "Choose how many red and how many blue. Watch the ratio, the whole and the fraction change.",
  "prompts": ["Make 3 red and 5 blue. Why is the ratio 3 : 5 but the fraction that is red not 3/5?",
              "Make 2 red and 4 blue, then 3 red and 6 blue. What stays the same? What changes?",
              "Press Swap the order. What happens to the ratio? Does the picture change?",
              "Find a mix where red is exactly half of the whole. What is the ratio?"]},
 "keywords": [
  {"word": "Ratio", "meaning": "Compares the size of one part with another part.", "eg": "3 red for every 5 blue: red : blue = 3 : 5", "match": "Compares one part with another part.",
   "tr": {"ar": "نسبة", "bn": "অনুপাত", "zh": "比", "fr": "Rapport", "pl": "Stosunek", "pt": "Razão", "ro": "Raport", "es": "Razón", "tr": "Oran", "uk": "Відношення", "ur": "نسبت"}},
  {"word": "Part", "meaning": "One of the pieces that a whole is split into. In a ratio, each number tells you how many parts.", "eg": "In 3 : 5 there are 3 parts red and 5 parts blue", "match": "One of the pieces the whole is split into.",
   "tr": {"ar": "جزء", "bn": "অংশ", "zh": "部分", "fr": "Partie", "pl": "Część", "pt": "Parte", "ro": "Parte", "es": "Parte", "tr": "Parça", "uk": "Частина", "ur": "حصہ"}},
  {"word": "Whole", "meaning": "All the parts together. For a ratio, add the parts to find how many parts make the whole.", "eg": "3 : 5 has 3 + 5 = 8 parts in the whole", "match": "All of the parts added together.",
   "tr": {"ar": "الكل", "bn": "সম্পূর্ণ", "zh": "整体", "fr": "Le tout", "pl": "Całość", "pt": "Todo", "ro": "Întreg", "es": "El todo", "tr": "Bütün", "uk": "Ціле", "ur": "کُل"}},
  {"word": "Proportion", "meaning": "How much of the whole one part is, often written as a fraction or a percentage.", "eg": f"Red is {fr(3, 8)} of the whole", "match": "One part compared with the whole.",
   "tr": {"ar": "تناسب", "bn": "সমানুপাত", "zh": "比例", "fr": "Proportion", "pl": "Proporcja", "pt": "Proporção", "ro": "Proporție", "es": "Proporción", "tr": "Orantı", "uk": "Пропорція", "ur": "تناسب"}},
  {"word": "Bar model", "meaning": "A diagram of equal boxes, one box for each part, so parts can be compared.", "eg": "3 : 5 drawn as 3 red boxes and 5 blue boxes, all the same size", "match": "A drawing of equal boxes, one for each part.",
   "tr": {"ar": "نموذج الأشرطة", "bn": "বার মডেল", "zh": "条形模型", "fr": "Modèle en barres", "pl": "Model paskowy", "pt": "Modelo de barras", "ro": "Model cu bare", "es": "Modelo de barras", "tr": "Şerit modeli", "uk": "Стрічкова модель", "ur": "بار ماڈل"}}],
 "doNow": [
  {"tag": "YESTERDAY · U5 L8 Applying rounding and estimating", "q": "A floor is 4.8 m by 3.1 m. Round each length to 1 significant figure to estimate its area.", "a": "5 × 3 = 15 m²"},
  {"tag": "LAST WEEK · U5 L5 Significant figures", "q": "What is the 2nd significant figure of 0.03814? What is its value?", "a": "8, which is 8 thousandths: 0.008"},
  {"tag": "LAST MONTH · U4 L5 Relating the ordinates", "q": "The y-coordinate is always 3 more than the x-coordinate. Complete: (2, __), (5, __), (−1, __)", "a": "(2, 5), (5, 8), (−1, 2)"},
  {"tag": "LAST YEAR · Y7 U6 L9 Perimeter expressions", "q": "A rectangle is 2x + 1 long and x wide. Write its perimeter as simply as you can.", "a": "2(2x + 1) + 2x = 6x + 2"}],
 "work": {"dn0": True, "dn3": True},
 "cycles": [
  {"short": "Ratio, parts and the whole", "title": "Use ratio to compare parts", "los": "Objective 1", "sectionAnim": "parts",
   "concept": {"title": "Part to part, or part to whole?",
    "points": ["A ratio compares one part with another part. A bag with 3 red counters for every 5 blue counters has red : blue = 3 : 5.",
               "The order matters: blue : red is 5 : 3. Say the parts in the order the question asks for.",
               "Add the parts to find the whole: 3 + 5 = 8 parts. A fraction or a percentage compares a part with the whole, not with the other part."],
    "key": "Ratio: part to part (3 : 5). Fraction or percentage: part to whole (3 out of 8).",
    "graph": bar([3, 5], ["Red", "Blue"], brace="8 parts"),
    "notes": "Ask: where have you seen ratios outside maths lessons? (Squash, recipes, maps, mixing paint.) Stress the order every time."},
   "pairs": [
    {"change": "a context in words, and the order swapped.",
     "method": {"title": "Write a ratio", "steps": [["Find the amount of each thing.", "4 red, 7 blue"], ["Write them in the order the question asks, with a colon between.", "red : blue = 4 : 7"], ["Check the order against the question.", "red first, then blue"]]},
     "ido": {"q": "A bag has 4 red counters and 7 blue counters. Write the ratio of red to blue.", "steps": ["Red: 4. Blue: 7", "Red first, then blue", "red : blue = 4 : 7"], "graph": bar([4, 7], ["Red", "Blue"], dots=True)},
     "wedo": {"q": "A class has 13 boys and 16 girls. Write the ratio of girls to boys.", "steps": ["Boys: 13. Girls: 16", "Girls first, then boys", "girls : boys = 16 : 13"]}},
    {"change": "a ratio with a 1 in it, and a different context.",
     "method": {"title": "Find the parts in the whole", "steps": [["Each number in the ratio is a number of parts.", "3 : 5 is 3 parts and 5 parts"], ["Draw a bar model: one box for each part, all the same size.", "3 boxes and 5 boxes"], ["Add the parts to find the whole.", "3 + 5 = 8 parts"]]},
     "ido": {"q": "Red : blue = 3 : 5. Draw a bar model. How many parts make the whole?", "steps": ["3 boxes for red, 5 boxes for blue", "All the boxes are the same size", "3 + 5 = 8 parts"], "graph": bar([3, 5], ["Red", "Blue"])},
     "wedo": {"q": "A mortar mix is cement : sand = 1 : 4. How many parts make the whole mix?", "steps": ["1 box for cement, 4 boxes for sand", "All the boxes are the same size", "1 + 4 = 5 parts"], "graph": bar([1, 4], ["Cement", "Sand"])}},
    {"change": "a different group, where the percentage is not a whole tens number.",
     "method": {"title": "Ratio, fraction and percentage", "steps": [["Ratio: part to part.", "8 have a pet, 12 don't: 8 : 12"], ["Fraction: part to whole.", f"8 out of 20 = {fr(8, 20)}"], ["Percentage: the fraction out of 100.", f"{fr(8, 20)} = {fr(40, 100)} = 40%"]]},
     "ido": {"q": "In a group of 20 students, 8 have a pet. Write the ratio pet : no pet, the fraction of the group with a pet, and the percentage with a pet.", "steps": ["No pet: 20 − 8 = 12, so pet : no pet = 8 : 12", f"Pet: 8 out of 20 = {fr(8, 20)}", f"{fr(8, 20)} = {fr(40, 100)} = 40%"], "graph": whole([2, 3], top="20 students: 5 boxes of 4", txt=["4", "4"])},
     "wedo": {"q": "A car park has 40 cars. 10 of them are electric. Write the ratio electric : not electric, the fraction that are electric, and the percentage that are electric.", "steps": ["Not electric: 40 − 10 = 30, so electric : not electric = 10 : 30", f"Electric: 10 out of 40 = {fr(10, 40)}", f"{fr(10, 40)} = {fr(1, 4)} = 25%"], "graph": whole([1, 3], top="40 cars: 4 boxes of 10", txt=["10", "10"])}}],
   "cloze": {"text": "A {ratio} compares one part with another part. In red : blue = 3 : 5 there are 3 + 5 = 8 parts in the {whole}. The {order} of a ratio matters: blue : red is 5 : 3. A fraction compares a part with the {whole}, so red is 3 out of {8}.",
             "extra": ["percentage", "5", "difference"]},
   "mcqs": [
    {"q": "A bag has 6 green sweets and 5 orange sweets. What is the ratio of orange to green?", "opts": ["6 : 5", "5 : 6", "5 : 11", "6 : 11"], "ans": "B",
     "why": ["That's green : orange: the order is the wrong way round", "✓ Orange first, then green", "11 is the whole: that compares orange with all the sweets", "That compares green with all the sweets"], "notes": "A: the order. C/D: mixing up part : part with part : whole."},
    {"q": "Cats : dogs = 2 : 7. How many parts make the whole?", "opts": ["7", "5", "9", "14"], "ans": "C",
     "why": ["That's only the dogs' parts", "That's the difference between the parts", "✓ 2 + 7 = 9 parts", "That multiplies the parts"], "notes": "B: subtracting. D: multiplying. Draw the bar model."}],
   "miscons": [
    {"who": "Ava", "task": "A team won 4 games and lost 6. Write the ratio of wins to games played.",
     "lines": ["wins: 4, losses: 6", "the ratio compares wins with losses", "wins : games played = 4 : 6", "simplified: 2 : 3"], "wrong": 1,
     "why": "Ava compared wins with losses, but the question asks for wins compared with all the games played. Games played is the whole: 4 + 6 = 10.",
     "fix": ["games played: 4 + 6 = 10", "wins : games played = 4 : 10", "simplified: 2 : 5"],
     "notes": "Ask: what is being compared with what? Is 'games played' a part or the whole?"}],
   "activity": {"title": "Ratio, parts and the whole", "mins": 7,
    "tiers": {"green": [
       {"q": "There are 3 red counters and 5 blue counters. Write the ratio red : blue.", "a": "3 : 5"},
       {"q": "Red : blue = 3 : 5. How many parts make the whole?", "a": "3 + 5 = 8 parts"},
       {"q": "A class has 12 girls and 15 boys. Write the ratio boys : girls.", "a": "Boys first: 15 : 12"}],
     "yellow": [
       {"q": "A recipe uses 250 g of flour and 100 g of sugar. Write the ratio sugar : flour.", "a": "100 : 250 (which simplifies to 2 : 5)"},
       {"q": "In a group of 30 students, 18 walk to school and the rest come by bus. Write the ratio walk : bus.", "a": "Bus: 30 − 18 = 12. walk : bus = 18 : 12 (or 3 : 2)"},
       {"q": "A box has 20 pens. 5 are red and the rest are black. Write the ratio red : black and the percentage of the pens that are red.", "a": f"Black: 15, so red : black = 5 : 15. Red is 5 out of 20 = {fr(1, 4)} = 25%"}],
     "red": [
       {"q": "Boys : girls in a class = 3 : 4. There are 28 students. How many parts make the whole? How many students are in one part?", "a": "3 + 4 = 7 parts. 28 ÷ 7 = 4 students in each part"},
       {"q": "A bag has red and blue counters in the ratio 2 : 5. Could there be 14 counters in the bag? 20? 35?", "a": "The whole is 7 parts, so the total must be a multiple of 7: 14 yes, 20 no, 35 yes"},
       {"q": "Tom says: 'Cats : dogs = 2 : 3, so 2/3 of the pets are cats.' What fraction of the pets are cats?", "a": f"2 + 3 = 5 parts in the whole, so cats are {fr(2, 5)}. Tom compared cats with dogs, not with all the pets"}]},
    "graph": {"tier": "green", **bar([3, 5], ["Red", "Blue"], dots=True)}},
   "hinge": {"q": "A drink is juice : water = 2 : 7. Which statement is true?", "opts": ["There are 7 parts in the drink", "There are 9 parts in the drink", "Juice is 2/7 of the drink", "Water : juice = 2 : 7"], "ans": "B", "fs": "28",
    "why": ["7 is only the water", "✓ 2 + 7 = 9 parts", "2/7 compares juice with water, not with the whole drink", "The order is swapped: water : juice = 7 : 2"],
    "notes": "C is the misconception for Part 2: the fraction of the whole uses the total parts. If many choose C, go back to the bar model before moving on."}},
  {"short": "Ratio to fractions", "title": "Turn a ratio into fractions", "los": "Objective 2", "sectionAnim": "fracs",
   "concept": {"title": "Fractions from a ratio",
    "points": [f"Red : blue = 3 : 5. The whole is 3 + 5 = 8 parts, so red is {fr(3, 8)} of the whole and blue is {fr(5, 8)} of the whole.",
               f"One part as a fraction of another: red is {fr(3, 5)} of blue, and blue is {fr(5, 3)} of red (that's 1⅔ times as much).",
               f"Backwards: if {fr(3, 8)} are red, the other {fr(5, 8)} are blue, so red : blue = 3 : 5."],
    "key": "Fraction of the whole: part ÷ total parts. One part compared with the other: part ÷ other part.",
    "graph": whole([3, 5], top="8 parts: red 3, blue 5"),
    "notes": f"Ask: is {fr(3, 5)} wrong? (Not wrong, but it compares red with blue, not with the whole.)"},
   "pairs": [
    {"change": "the other part, and different numbers.",
     "method": {"title": "Fraction of the whole", "steps": [["Add the parts to find the whole.", "3 + 5 = 8 parts"], ["The part goes on top, the whole on the bottom.", f"red: {fr(3, 8)}"], ["Check: the fractions of all the parts add to 1.", f"{fr(3, 8)} + {fr(5, 8)} = 1"]]},
     "ido": {"q": "Red : blue = 3 : 5. What fraction of the counters are red?", "steps": ["3 + 5 = 8 parts", f"Red is 3 of the 8 parts: {fr(3, 8)}", f"Blue is {fr(5, 8)}; {fr(3, 8)} + {fr(5, 8)} = 1"], "graph": whole([3, 5], top="8 parts")},
     "wedo": {"q": "Boys : girls = 7 : 4. What fraction of the class are girls?", "steps": ["7 + 4 = 11 parts", f"Girls are 4 of the 11 parts: {fr(4, 11)}", f"Boys are {fr(7, 11)}; {fr(4, 11)} + {fr(7, 11)} = 1"], "graph": whole([7, 4], top="11 parts")}},
    {"change": "a ratio where the second part is smaller.",
     "method": {"title": "One part as a fraction of another", "steps": [["Read which part is compared with which.", "red compared with blue"], ["The part you're describing on top, the one you compare with on the bottom.", f"red is {fr(3, 5)} of blue"], ["The other way round: flip it.", f"blue is {fr(5, 3)} of red: 1⅔ times as much"]]},
     "ido": {"q": "Red : blue = 3 : 5. Complete: red is ___ of blue. Blue is ___ times red.", "steps": ["Red compared with blue: 3 parts against 5", f"Red is {fr(3, 5)} of blue", f"Blue is {fr(5, 3)} = 1⅔ times red"], "graph": bar([3, 5], ["Red", "Blue"])},
     "wedo": {"q": "Cats : dogs = 8 : 2. Complete: dogs are ___ of cats. Cats are ___ times dogs.", "steps": ["Dogs compared with cats: 2 parts against 8", f"Dogs are {fr(2, 8)} = {fr(1, 4)} of cats", "Cats are 8 ÷ 2 = 4 times dogs"], "graph": bar([8, 2], ["Cats", "Dogs"])}},
    {"change": "a different fraction, and a different context.",
     "method": {"title": "From a fraction back to a ratio", "steps": [["The bottom of the fraction is the whole.", f"{fr(3, 8)}: 8 parts in the whole"], ["The rest is the other part.", "8 − 3 = 5 parts"], ["Write the parts as a ratio.", "3 : 5"]]},
     "ido": {"q": f"{fr(3, 8)} of the counters in a bag are red. The rest are blue. Write the ratio red : blue.", "steps": ["8 parts in the whole, 3 are red", "Blue: 8 − 3 = 5 parts", "red : blue = 3 : 5"], "graph": whole([3, 5], top="8 parts")},
     "wedo": {"q": f"{fr(2, 9)} of a class walk to school. The rest do not. Write the ratio walk : don't walk.", "steps": ["9 parts in the whole, 2 walk", "Don't walk: 9 − 2 = 7 parts", "walk : don't walk = 2 : 7"], "graph": whole([2, 7], top="9 parts")}}],
   "cloze": {"text": "Red : blue = 2 : 3. The whole is {5} parts. Red is {two} fifths of the whole and blue is three fifths. Red compared with blue is {two} thirds. If you know a fraction of the whole, the bottom number is the {whole} and the rest is the other {part}.",
             "extra": ["three", "ratio", "6"]},
   "mcqs": [
    {"q": "Red : blue = 4 : 5. What fraction of the counters are blue?", "opts": ["5/4", "4/9", "5/9", "4/5"], "ans": "C",
     "why": ["That compares blue with red", "That's the fraction that are red", "✓ 5 of the 4 + 5 = 9 parts", "That compares red with blue"], "notes": "D/A: part over part. B: the wrong part."},
    {"q": "2/7 of a playlist is rap. The rest is pop. What is the ratio rap : pop?", "opts": ["2 : 7", "2 : 5", "5 : 2", "2 : 9"], "ans": "B",
     "why": ["7 is the whole, not the pop", "✓ Pop is 7 − 2 = 5 parts", "That's pop : rap", "That adds 2 and 7, but 7 is already the whole"], "notes": "A and D are the key misconceptions: is 7 a part or the whole?"}],
   "miscons": [
    {"who": "Leo", "task": "Squash : water = 1 : 4. What fraction of the drink is squash?",
     "lines": ["squash is 1 part and water is 4 parts", "the fraction is squash over water", "squash is 1/4 of the drink", "so the drink is 25% squash"], "wrong": 1,
     "why": "Leo put squash over water. A fraction of the drink compares squash with the whole drink: 1 + 4 = 5 parts.",
     "fix": ["the whole drink is 1 + 4 = 5 parts", "squash is 1 out of 5 parts: 1/5", "so the drink is 20% squash"],
     "notes": "Ask: what is the whole here? Draw the bar model and count all the boxes."}],
   "activity": {"title": "Turn a ratio into fractions", "mins": 7,
    "tiers": {"green": [
       {"q": "Red : blue = 2 : 3. How many parts make the whole? What fraction of the counters are red?", "a": f"2 + 3 = 5 parts. Red: {fr(2, 5)}"},
       {"q": "Red : blue = 4 : 5. What fraction of the counters are blue?", "a": f"4 + 5 = 9 parts. Blue: {fr(5, 9)}"},
       {"q": "Squash : water = 1 : 6. What fraction of the drink is squash?", "a": f"1 + 6 = 7 parts. Squash: {fr(1, 7)}"}],
     "yellow": [
       {"q": "Boys : girls = 5 : 7. What fraction of the class are boys? What fraction are girls?", "a": f"12 parts. Boys {fr(5, 12)}, girls {fr(7, 12)}"},
       {"q": "Cats : dogs = 3 : 8. Cats are what fraction of dogs?", "a": f"Cats compared with dogs: {fr(3, 8)}"},
       {"q": "3/10 of a bag of sweets are red. The rest are yellow. Write the ratio red : yellow.", "a": "Yellow is 10 − 3 = 7 parts: red : yellow = 3 : 7"}],
     "red": [
       {"q": "Red : blue = 2 : 5. How many times as many blue counters are there as red?", "a": "5 ÷ 2 = 2.5 times as many"},
       {"q": "Red : blue : green = 2 : 3 : 5. What fraction of the counters are green? What fraction are not red?", "a": f"10 parts. Green {fr(5, 10)} = {fr(1, 2)}. Not red: 8 parts, {fr(8, 10)} = {fr(4, 5)}"},
       {"q": "Boys : girls = 3 : 5. There are 24 boys. How many girls are there? How many students altogether?", "a": "3 parts = 24, so 1 part = 8. Girls: 5 × 8 = 40. Altogether: 64"}]},
    "graph": {"tier": "green", **whole([2, 3], top="the whole")}},
   "problem": {"title": "Which drink is stronger?",
    "context": "Two jugs of orange squash. Jug A is made with squash : water = 1 : 3. Jug B is made with squash : water = 2 : 5.",
    "question": "(a) What fraction of each jug is squash? (b) Which jug tastes stronger of orange?",
    "think": ["What is the whole in each jug? Draw a bar model for each.", "Jug B has more squash in the ratio. Does that mean it is stronger?", "How can you compare 1/4 and 2/7? (Common denominators, or decimals.)"],
    "graph": {"bar": {"rows": [{"label": "Jug A", "segs": [{"n": 1, "color": "accent4"}, {"n": 3, "color": "accent3"}]}, {"label": "Jug B", "segs": [{"n": 2, "color": "accent4"}, {"n": 5, "color": "accent3"}]}]}},
    "answer": [f"(a) Jug A: 1 + 3 = 4 parts, squash is {fr(1, 4)}. Jug B: 2 + 5 = 7 parts, squash is {fr(2, 7)}.",
               f"(b) {fr(1, 4)} = {fr(7, 28)} and {fr(2, 7)} = {fr(8, 28)}, so Jug B is stronger (just). As decimals: 0.25 and about 0.286.",
               "More squash in the ratio is not enough on its own: Jug B also has more water. Compare each part with its own whole."],
    "notes": "Many will say B 'because 2 is bigger than 1' or A 'because 3 is less water than 5': both are reasoning about parts, not the whole. Push for the fraction of the whole."},
   "hinge": {"q": "Red : blue = 3 : 7. Which is true?", "opts": ["Red is 3/7 of the counters", "Red is 3/10 of the counters", "Blue is 7/3 of the counters", "Red is 7/10 of the counters"], "ans": "B", "fs": "28",
    "why": ["3/7 compares red with blue, not with all the counters", "✓ 3 of the 3 + 7 = 10 parts", "7/3 compares blue with red; a fraction of the counters can't be more than 1", "7/10 is the blue"],
    "notes": "A is the part-over-part misconception from the lesson. C: a fraction of the whole greater than 1 is impossible."}}],
 "tiered": {
  "bronze": [["LO1", "A bag has 9 red and 4 yellow sweets. Write the ratio red : yellow and the ratio yellow : red.", "9 : 4 and 4 : 9"],
             ["LO1", "Use bar model 1. Write the ratio it shows and the number of parts in the whole.", "2 : 5, 7 parts"],
             ["LO1", "Paint is mixed blue : white = 3 : 2. How many parts make the whole?", "5 parts"],
             ["LO2", "Red : blue = 1 : 3. What fraction of the counters are red? What fraction are blue?", f"{fr(1, 4)} and {fr(3, 4)}"],
             ["LO2", "Apples : pears = 5 : 6. What fraction of the fruit are pears?", fr(6, 11)]],
  "silver": [["LO1", "A team played 25 games and won 15. The rest were lost. Write the ratio won : lost and the percentage of games won.", "15 : 10 (3 : 2); 60%"],
             ["LO2", "Boys : girls = 4 : 5. Write the boys as a fraction of the class, and the boys as a fraction of the girls.", f"{fr(4, 9)} of the class; {fr(4, 5)} of the girls"],
             ["LO2", "5/8 of a field is grass. The rest is mud. Write the ratio grass : mud.", "5 : 3"],
             ["LO1", "Write two different ratios, each with 12 parts in the whole.", "Any two, e.g. 5 : 7 and 1 : 11"],
             ["LO2", "Sand : cement = 3 : 1. What percentage of the mix is cement?", f"{fr(1, 4)} = 25%"]],
  "gold": [["LO2", "Red : blue : green = 1 : 2 : 3. What fraction of the counters are not blue?", f"6 parts; not blue: 4 parts, {fr(4, 6)} = {fr(2, 3)}"],
           ["LO1", "Counters are red and blue in the ratio 4 : 3. Could there be 30 counters altogether? Explain.", "No: the whole is 7 parts, so the total must be a multiple of 7, and 30 isn't"],
           ["LO2", "In a class, girls are 3/4 of the boys. Write the ratio girls : boys and the fraction of the class that are girls.", f"3 : 4, so girls are {fr(3, 7)} of the class"],
           ["LO2", "Drink A is juice : water = 2 : 3. Drink B is juice : water = 3 : 5. Which drink has the bigger fraction of juice?", f"A: {fr(2, 5)} = 0.4; B: {fr(3, 8)} = 0.375. Drink A"],
           ["LO1", "A ratio has 3 parts in the whole and the first part is twice the second. Find the ratio. Now find one with 3 times as many parts in the whole.", "2 : 1; then 6 : 3 (9 parts)"]]},
 "exitA": [{"q": "A bag has 6 green and 11 white marbles. Write the ratio white : green. How many parts make the whole?", "a": "11 : 6; 17 parts"},
           {"q": "Juice : water = 2 : 9. What fraction of the drink is juice? What fraction of the water is the juice?", "a": f"{fr(2, 11)} of the drink; {fr(2, 9)} of the water"}],
 "exitB": [{"q": "A bag has 8 red and 13 yellow sweets. Write the ratio yellow : red. How many parts make the whole?", "a": "13 : 8; 21 parts"},
           {"q": "Paint is blue : white = 3 : 4. What fraction of the paint is blue? What fraction of the white is the blue?", "a": f"{fr(3, 7)} of the paint; {fr(3, 4)} of the white"}],
 "plenary": {"q": "Boys : girls in a club = 2 : 3. There are 12 boys. How many girls are there? What fraction of the club are girls?",
   "follow": "Next lesson: equivalent ratios. Why is 2 : 3 the same as 12 : 18?",
   "graph": bar([2, 3], ["Boys", "Girls"], right=["12 boys", "? girls"]),
   "notes": f"2 parts = 12, so 1 part = 6. Girls: 3 × 6 = 18. The club has 30, so girls are {fr(18, 30)} = {fr(3, 5)}: the same as 3 of the 5 parts. Ask: did we need the 12 to find the fraction?"},
}
import re
def fix(x):  # every fraction typed as 2/3 in the text becomes a proper fraction
    if isinstance(x, str): return re.sub(r"(?<![\d.,/])(\d+)/(\d+)(?![\d/])", lambda m: fr(m.group(1), m.group(2)), x)
    if isinstance(x, list): return [fix(y) for y in x]
    if isinstance(x, dict): return {k: (v if k in ("tag", "lines", "fix") else fix(v)) for k, v in x.items()}  # handwritten working keeps 1/4 as students write it
    return x
L = fix(L)
json.dump(L, open("/home/claude/web/u6-l1.json", "w"), ensure_ascii=False, indent=1)
print("ok", sum(len(c["pairs"]) for c in L["cycles"]), "pairs")
