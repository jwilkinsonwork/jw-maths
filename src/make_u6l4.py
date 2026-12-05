# Builds u6-l4.json: Year 8 Unit 6 Lesson 4, Equal proportion
import json, re
SUP, SUB = "⁰¹²³⁴⁵⁶⁷⁸⁹", "₀₁₂₃₄₅₆₇₈₉"
def fr(n, d): return "".join(SUP[int(c)] for c in str(n)) + "⁄" + "".join(SUB[int(c)] for c in str(d))
def rtab(heads, rows, arrows=None): return {"rtab": {"heads": heads, "rows": rows, **({"arrows": arrows} if arrows else {})}}
def ar(f, t, x): return {"from": f, "to": t, "t": x}
def grid(xmax, ymax, lines=(), pts=(), xs=1, ys=1, xt="x", yt="y", ylab=None):
    g = {"xr": [0, xmax, xs], "yr": [0, ymax, ys], "axisAtMin": True, "xTitle": xt, "yTitle": yt,
         "lines": [{"m": m, "c": 0, "color": c, **({"label": l, "lx": lx, "ly": ly} if l else {})} for m, c, l, lx, ly in lines],
         "pts": [{"x": x, "y": y, "color": c, **({"label": l} if l else {})} for x, y, c, l in pts]}
    if ylab: g["yLabelStep"] = ylab
    return g

L = {
 "id": "U6-L4", "unit": "Year 8 · Ratio review", "title": "Equal proportion",
 "objectives": [
  {"n": "1", "short": "Ratio as a rate", "head": "Use a ratio as a rate",
   "text": "I can write a rate as a ratio, find the unit rate (the amount for one), and use it to find other amounts and to compare rates.",
   "pos": "Be able to use ratios to express rates of change", "cycle": "Part 1"},
  {"n": "2", "short": "Ratio on a graph", "head": "Show equal ratios on a graph",
   "text": "I can plot equivalent ratios as coordinates, explain why they make a straight line through the origin, and use the gradient as the rate.",
   "pos": "Experience graphical representations of ratio on the Cartesian plane", "cycle": "Part 2"}],
 "timing": [["0–5", "Do Now"], ["5–9", "Key words and explore"], ["9–24", "Part 1: ratio as a rate"], ["24–39", "Part 2: ratio on a graph (with problem solving)"], ["39–54", "Tiered practice"], ["54–58", "Exit ticket A and self-mark"], ["58–60", "Plenary"]],
 "pace": {"donow": [0, 5], "obj": [5, 6], "kw": [6, 8], "explore": [8, 9], "p1": [9, 24], "p2": [24, 39], "tier": [39, 54], "exit": [54, 58], "plen": [58, 60]},
 "resources": "Exit ticket B slips. Optional: squared paper for plotting.",
 "prereq": [
  {"title": "Plotting coordinates", "remind": "Across (x) first, then up (y).", "eg": "(3, 6): 3 across, 6 up"},
  {"title": "Gradient", "remind": "Gradient = rise ÷ run: how much y goes up for every 1 across.", "eg": "from (0, 0) to (2, 6): 6 ÷ 2 = 3"},
  {"title": "Equivalent ratios", "remind": "Multiply or divide both parts by the same number.", "eg": "2 : 3 = 6 : 9"}],
 "explore": {"title": "the ratio grapher",
  "intro": "Choose a ratio for line A and line B. Each ratio's equivalent ratios are plotted as points. Watch the line, the gradient and the unit rate.",
  "prompts": ["Make A = 1 : 2. Where are the points? What do they all have in common?",
              "Make A = 2 : 4 and B = 3 : 6. Why do the lines match?",
              "Make B steeper than A. What happened to the unit rate?",
              "Why does every line go through (0, 0)? What would 0 : 0 mean?"]},
 "keywords": [
  {"word": "Rate", "meaning": "A ratio that compares two different kinds of quantity, like litres and minutes.", "eg": "3 litres every 2 minutes: litres : minutes = 3 : 2", "match": "Compares two different kinds of quantity.",
   "tr": {"ar": "معدل", "bn": "হার", "zh": "比率", "fr": "Taux", "pl": "Tempo", "pt": "Taxa", "ro": "Rată", "es": "Tasa", "tr": "Hız", "uk": "Темп", "ur": "شرح"}},
  {"word": "Unit rate", "meaning": "How much of one quantity there is for 1 of the other. Divide to find it.", "eg": "3 litres in 2 minutes is 1.5 litres per minute", "match": "The amount for exactly one.",
   "tr": {"ar": "معدل الوحدة", "bn": "একক হার", "zh": "单位率", "fr": "Taux unitaire", "pl": "Stawka jednostkowa", "pt": "Taxa unitária", "ro": "Rată unitară", "es": "Tasa unitaria", "tr": "Birim oran", "uk": "Кількість на одиницю", "ur": "فی اکائی شرح"}},
  {"word": "Proportional", "meaning": "Two quantities that stay in the same ratio: double one and the other doubles.", "eg": "pens at 30p each: 2 pens 60p, 4 pens £1.20", "match": "Always in the same ratio.",
   "tr": {"ar": "متناسب", "bn": "সমানুপাতিক", "zh": "成比例", "fr": "Proportionnel", "pl": "Proporcjonalny", "pt": "Proporcional", "ro": "Proporțional", "es": "Proporcional", "tr": "Orantılı", "uk": "Пропорційний", "ur": "متناسب"}},
  {"word": "Gradient", "meaning": "How steep a line is: how much y goes up for every 1 across. For a ratio line it's the unit rate.", "eg": "the line through (2, 3) and (0, 0) has gradient 1.5", "match": "How much y goes up for every 1 across.",
   "tr": {"ar": "الميل", "bn": "ঢাল", "zh": "斜率", "fr": "Pente", "pl": "Nachylenie", "pt": "Declive", "ro": "Pantă", "es": "Pendiente", "tr": "Eğim", "uk": "Кутовий коефіцієнт", "ur": "ڈھلوان"}},
  {"word": "Origin", "meaning": "The point (0, 0) where the axes cross. Every line showing a ratio passes through it.", "eg": "0 minutes, 0 litres", "match": "The point (0, 0).",
   "tr": {"ar": "نقطة الأصل", "bn": "মূলবিন্দু", "zh": "原点", "fr": "Origine", "pl": "Początek układu współrzędnych", "pt": "Origem", "ro": "Origine", "es": "Origen", "tr": "Orijin", "uk": "Початок координат", "ur": "مبدا"}}],
 "doNow": [
  {"tag": "YESTERDAY · U6 L3 Sharing in a ratio", "q": "Share £45 in the ratio 4 : 5.", "a": "9 parts, £5 each: £20 and £25"},
  {"tag": "LAST WEEK · U5 L8 Applying rounding and estimating", "q": "Pens cost 98p each. Estimate the cost of 21 pens, in pounds.", "a": "£1 × 20 = £20"},
  {"tag": "LAST MONTH · U4 L8 Equation of a line (1)", "q": "Does the point (3, 11) lie on the line y = 4x − 1?", "a": "4 × 3 − 1 = 11, so yes"},
  {"tag": "LAST YEAR · Y7 U6 L12 Growing tree patterns", "q": "A pattern grows 5, 9, 13, 17, … Write an expression for the nth term.", "a": "It goes up by 4 each time: 4n + 1"}],
 "work": {"dn0": True, "dn3": True},
 "cycles": [
  {"short": "Ratio as a rate", "title": "Use a ratio as a rate", "los": "Objective 1", "sectionAnim": "rate",
   "concept": {"title": "How much for one?",
    "points": ["A ratio can compare two different kinds of quantity: 3 litres every 2 minutes is litres : minutes = 3 : 2. That's a rate.",
               "Divide to find the unit rate, the amount for 1: 3 ÷ 2 = 1.5 litres per minute.",
               "Multiply the unit rate to find any amount: 10 × 1.5 = 15 litres in 10 minutes. To compare two rates, compare their unit rates."],
    "key": "Rate: a ratio of two different quantities. Unit rate: divide to find the amount for one.",
    "graph": rtab(["Minutes", "Litres"], [[2, 3], [1, 1.5], [10, 15]], [ar(0, 1, "÷ 2"), ar(1, 2, "× 10")]),
    "notes": "Ask: is 3 : 2 a part : part ratio? (No: litres and minutes aren't parts of one whole. That's what makes it a rate.)"},
   "pairs": [
    {"change": "pages and minutes, and a different multiplier.",
     "method": {"title": "Find and use the unit rate", "steps": [["Write what you know as a ratio.", "12 litres : 4 minutes"], ["Divide to find the amount for 1.", "12 ÷ 4 = 3 litres per minute"], ["Multiply for the amount you need.", "7 × 3 = 21 litres"]]},
     "ido": {"q": "A tap fills 12 litres in 4 minutes. How many litres does it fill per minute? How many litres in 7 minutes?", "steps": ["12 litres : 4 minutes", "12 ÷ 4 = 3 litres per minute", "7 × 3 = 21 litres"], "graph": rtab(["Minutes", "Litres"], [[4, 12], [1, "?"], [7, "?"]])},
     "wedo": {"q": "A printer prints 45 pages in 3 minutes. How many pages does it print per minute? How many pages in 8 minutes?", "steps": ["45 pages : 3 minutes", "45 ÷ 3 = 15 pages per minute", "8 × 15 = 120 pages"]}},
    {"change": "kilograms instead of metres, and a whole-number unit price.",
     "method": {"title": "When the numbers don't scale neatly", "steps": [["Find the cost of 1.", "£8 ÷ 5 = £1.60"], ["Multiply by the amount you need.", "12 × £1.60"], ["Work it out.", "£19.20"]]},
     "ido": {"q": "5 m of rope costs £8. How much do 12 m cost?", "steps": ["£8 ÷ 5 = £1.60 per metre", "12 × £1.60", "= £19.20"], "graph": rtab(["Metres", "Cost (£)"], [[5, 8], [1, "?"], [12, "?"]], [ar(0, 1, "÷ 5"), ar(1, 2, "× 12")])},
     "wedo": {"q": "4 kg of apples cost £6. How much do 10 kg cost?", "steps": ["£6 ÷ 4 = £1.50 per kg", "10 × £1.50", "= £15"], "graph": rtab(["Kilograms", "Cost (£)"], [[4, 6], [1, "?"], [10, "?"]])}},
    {"change": "fuel and miles, and the other answer this time.",
     "method": {"title": "Compare two rates", "steps": [["Find the unit rate for each.", "70p a can and 65p a can"], ["Compare the unit rates.", "65p is less"], ["Answer the question in words.", "Shop B is better value"]]},
     "ido": {"q": "Shop A sells 6 cans for £4.20. Shop B sells 10 cans for £6.50. Which shop is better value?", "steps": ["A: £4.20 ÷ 6 = 70p a can", "B: £6.50 ÷ 10 = 65p a can", "Shop B is better value"]},
     "wedo": {"q": "Car A travels 240 miles on 6 gallons of fuel. Car B travels 175 miles on 5 gallons. Which car goes further on one gallon?", "steps": ["A: 240 ÷ 6 = 40 miles per gallon", "B: 175 ÷ 5 = 35 miles per gallon", "Car A goes further"]}}],
   "cloze": {"text": "A {rate} compares two different kinds of quantity, like litres and minutes. Divide to find the amount for {one}: the unit rate. {Multiply} the unit rate to find any amount. To compare two rates, compare the amount {per} one unit.",
             "extra": ["add", "total", "difference"]},
   "mcqs": [
    {"q": "A machine makes 40 bottles in 5 minutes. How many bottles does it make in 1 minute?", "opts": ["8", "200", "35", "45"], "ans": "A",
     "why": ["✓ 40 ÷ 5 = 8", "That multiplies instead of dividing", "That takes away 5", "That adds 5"], "notes": "B is the key slip: dividing the right way round."},
    {"q": "3 pens cost £2.10. How much do 5 pens cost?", "opts": ["£3.50", "£4.10", "£10.50", "£0.70"], "ans": "A",
     "why": ["✓ 70p each, 5 × 70p = £3.50", "That adds £2 for the 2 extra pens: rates multiply, they don't add", "That's £2.10 × 5: £2.10 is for 3 pens, not 1", "That's the cost of one pen"], "notes": "B is additive thinking; C forgets to find one first."}],
   "miscons": [
    {"who": "Leo", "task": "A tap fills 12 litres in 3 minutes. How long does it take to fill 20 litres?",
     "lines": ["12 litres in 3 minutes", "12 × 3 = 36 litres per minute", "20 ÷ 36 = 0.56", "about half a minute"], "wrong": 1,
     "why": "Leo multiplied instead of dividing. The litres for 1 minute is 12 ÷ 3 = 4, not 12 × 3. A tap that fills 12 litres in 3 minutes can't fill 36 in one minute.",
     "fix": ["12 ÷ 3 = 4 litres per minute", "20 ÷ 4 = 5", "5 minutes"],
     "notes": "Ask: is Leo's answer sensible? 20 litres is more than 12, so it must take more than 3 minutes."}],
   "activity": {"title": "Ratio as a rate", "mins": 7,
    "tiers": {"green": [
       {"q": "A tap fills 10 litres in 2 minutes. How many litres does it fill per minute? (Divide the litres by the minutes.)", "a": "10 ÷ 2 = 5 litres per minute"},
       {"q": "Pencils cost 30p each. How much do 4 pencils cost? How much do 9 pencils cost? (Answer in pence.)", "a": "120p and 270p"},
       {"q": "A car travels 120 miles in 3 hours at a steady speed. How far does it go in 1 hour? In 5 hours?", "a": "40 miles, then 200 miles"}],
     "yellow": [
       {"q": "6 m of ribbon costs £9. How much do 10 m cost?", "a": "£1.50 a metre: £15"},
       {"q": "A machine fills 45 bottles in 5 minutes. How long does it take to fill 72 bottles?", "a": "9 bottles a minute: 72 ÷ 9 = 8 minutes"},
       {"q": "Shop A sells 4 cans for £3. Shop B sells 6 cans for £4.20. Which shop is better value?", "a": "A: 75p a can. B: 70p a can. Shop B"}],
     "red": [
       {"q": "A recipe for 6 people needs 450 g of rice. Kim has 1 kg of rice. What is the largest number of people she can feed?", "a": "75 g each. 1000 ÷ 75 = 13.3, so 13 people"},
       {"q": "£5 buys 6 euros. How many euros does £40 buy? How many pounds do you need for 66 euros?", "a": "× 8: 48 euros. 66 ÷ 6 = 11, × 5: £55"},
       {"q": "A tap drips 6 ml every 4 seconds. How much drips in 10 seconds? Would the points (4, 6) and (10, that amount) lie on a straight line through (0, 0)? (x is seconds, y is ml.)", "a": "1.5 ml a second: 15 ml. Yes: both are in the ratio 2 : 3"}]},
    "graph": {"tier": "green", **rtab(["Minutes", "Litres"], [[2, 10], [1, "?"]], [ar(0, 1, "÷ 2")])}},
   "hinge": {"q": "5 kg of potatoes cost £3. Which is the same rate?", "opts": ["10 kg for £6", "10 kg for £8", "1 kg for £3", "15 kg for £5"], "ans": "A", "fs": "28",
    "why": ["✓ Both × 2", "That adds 5 to both", "That's the cost of 5 kg, not 1 kg", "The numbers are swapped round"],
    "notes": "B: additive thinking. If many choose C, revisit the unit rate: £3 ÷ 5 = 60p."}},
  {"short": "Ratio on a graph", "title": "Show equal ratios on a graph", "los": "Objective 2", "sectionAnim": "graph",
   "concept": {"title": "Equal ratios make a straight line",
    "points": ["Plot equivalent ratios as coordinates: 2 : 3, 4 : 6, 6 : 9 become (2, 3), (4, 6) and (6, 9).",
               "They lie on a straight line through the origin (0, 0), because 0 of one goes with 0 of the other.",
               "The gradient is the unit rate: 3 ÷ 2 = 1.5, so y goes up 1.5 for every 1 across. A steeper line is a faster rate."],
    "key": "Equivalent ratios plotted as points: a straight line through (0, 0). Gradient = unit rate.",
    "graph": grid(8, 12, [(1.5, "accent3", "", 0, 0)], [(2, 3, "accent1", "(2, 3)"), (4, 6, "accent1", "(4, 6)"), (6, 9, "accent1", "(6, 9)")]),
    "notes": "Ask: what would a point above the line mean? (More y for that x: a different, bigger ratio.)"},
   "pairs": [
    {"change": "a different ratio, and a half-way value to read.",
     "method": {"title": "Plot a ratio and read from it", "steps": [["Write equivalent ratios as coordinates.", "(1, 2), (2, 4), (3, 6)"], ["Plot them and join with a straight line through (0, 0).", "a straight line"], ["Read across from the value you know.", "x = 3.5 → y = 7"]]},
     "ido": {"q": "Paint is mixed blue : yellow = 1 : 2. Plot blue (x) against yellow (y) for 1, 2, 3 and 4 litres of blue. How much yellow goes with 3.5 litres of blue?", "steps": ["(1, 2), (2, 4), (3, 6), (4, 8)", "A straight line through (0, 0)", "x = 3.5 gives y = 7 litres"], "graph": grid(5, 10, [(2, "accent3", "", 0, 0)], [(1, 2, "accent1", ""), (2, 4, "accent1", ""), (3, 6, "accent1", ""), (4, 8, "accent1", "")], xt="blue (litres)", yt="yellow (litres)")},
     "wedo": {"q": "Squash : water = 1 : 3. Plot squash (x) against water (y) for 1, 2 and 3 litres of squash. How much water goes with 2.5 litres of squash?", "steps": ["(1, 3), (2, 6), (3, 9)", "A straight line through (0, 0)", "x = 2.5 gives y = 7.5 litres"], "graph": grid(4, 12, [], [], xt="squash (litres)", yt="water (litres)")}},
    {"change": "distance and time instead of cost, and a whole-number gradient.",
     "method": {"title": "The gradient is the rate", "steps": [["Pick a point on the line (not the origin).", "(4, 6)"], ["Gradient = rise ÷ run.", "6 ÷ 4 = 1.5"], ["Say what it means.", "£1.50 for each kg"]]},
     "ido": {"q": "The line shows the cost of apples. It passes through (4, 6), where x is kg and y is £. Find the gradient. What does it mean?", "steps": ["(0, 0) to (4, 6): rise 6, run 4", "6 ÷ 4 = 1.5", "Apples cost £1.50 per kg"], "graph": grid(6, 9, [(1.5, "accent3", "", 0, 0)], [(4, 6, "accent1", "(4, 6)")], xt="kg", yt="£")},
     "wedo": {"q": "A cyclist rides at a steady speed. The line passes through (2, 30), where x is hours and y is km. Find the gradient. What does it mean?", "steps": ["(0, 0) to (2, 30): rise 30, run 2", "30 ÷ 2 = 15", "15 km per hour"], "graph": grid(4, 60, [(15, "accent3", "", 0, 0)], [(2, 30, "accent1", "(2, 30)")], ys=5, xt="hours", yt="km", ylab=10)}},
    {"change": "a different ratio, with the 'no' point below the line instead of above.",
     "method": {"title": "Is a point on the line?", "steps": [["Find the multiplier from x.", "6 ÷ 2 = 3"], ["Multiply the ratio's y by it.", "5 × 3 = 15"], ["If it matches, the point is on the line.", "(6, 15) ✓"]]},
     "ido": {"q": "A line through the origin shows the ratio x : y = 2 : 5. Is (6, 15) on the line? Is (8, 18) on the line?", "steps": ["6 = 2 × 3, and 5 × 3 = 15: (6, 15) is on the line", "8 = 2 × 4, and 5 × 4 = 20, not 18", "(8, 18) is not on the line: it's below it"], "graph": grid(10, 25, [(2.5, "accent3", "", 0, 0)], [(6, 15, "accent1", "(6, 15)"), (8, 18, "accent4", "(8, 18)")], ys=1, ylab=5)},
     "wedo": {"q": "A line through the origin shows the ratio x : y = 3 : 4. Is (9, 12) on the line? Is (12, 15) on the line?", "steps": ["9 = 3 × 3, and 4 × 3 = 12: on the line", "12 = 3 × 4, and 4 × 4 = 16, not 15", "(12, 15) is not on the line"]}}],
   "cloze": {"text": "Equivalent ratios plotted as coordinates lie on a {straight} line that passes through the {origin}. The {gradient} of the line is the unit rate. A {steeper} line shows a faster rate.",
             "extra": ["curved", "axis", "area"]},
   "mcqs": [
    {"q": "Which point lies on the line for the ratio x : y = 3 : 2?", "opts": ["(9, 6)", "(6, 3)", "(2, 3)", "(5, 4)"], "ans": "A",
     "why": ["✓ 3 : 2 × 3", "6 : 3 is 2 : 1", "The ratio is the wrong way round", "That adds 2 to each part"], "notes": "C: x and y swapped. D: additive thinking."},
    {"q": "Line A goes through (0, 0) and (2, 6). Line B goes through (0, 0) and (3, 6). Which is true?", "opts": ["A is steeper", "B is steeper", "They are parallel", "They have the same gradient"], "ans": "A",
     "why": ["✓ A's gradient is 6 ÷ 2 = 3, B's is 6 ÷ 3 = 2", "B takes longer to reach 6, so it's less steep", "They meet at the origin, so they can't be parallel", "3 and 2 are different gradients"], "notes": "B: students think 'reaches further' means steeper."}],
   "miscons": [
    {"who": "Ava", "task": "A line shows the cost of fabric. It passes through (0, 0) and (4, 10), where x is metres and y is £. Find the cost per metre.",
     "lines": ["(0, 0) and (4, 10)", "gradient = run ÷ rise", "= 4 ÷ 10 = 0.4", "so £0.40 per metre"], "wrong": 1,
     "why": "Ava divided the run by the rise. The gradient is rise ÷ run: how much y goes up for every 1 across.",
     "fix": ["gradient = rise ÷ run", "= 10 ÷ 4 = 2.5", "so £2.50 per metre"],
     "notes": "Ask: 4 metres cost £10. Can 1 metre cost only 40p?"}],
   "activity": {"title": "Ratio on a graph", "mins": 7,
    "tiers": {"green": [
       {"q": "Red : blue = 1 : 2. Write the coordinates (red, blue) for 1, 2 and 3 red: (1, ?), (2, ?), (3, ?).", "a": "(1, 2), (2, 4), (3, 6)"},
       {"q": "The line on the grid shows the ratio x : y = 1 : 3. What is y when x = 3?", "a": "y = 9"},
       {"q": "A line goes through (0, 0) and (2, 8). What is its gradient? (Rise ÷ run.)", "a": "8 ÷ 2 = 4"}],
     "yellow": [
       {"q": "The points (2, 3) and (4, 6) are on a line through the origin. What is y when x = 10?", "a": "1.5 × 10 = 15"},
       {"q": "A line through the origin shows the ratio x : y = 4 : 5. Is (12, 15) on it? Is (16, 18) on it?", "a": "(12, 15) yes; (16, 18) no, it would be (16, 20)"},
       {"q": "The cost of cheese is a line through (0, 0) and (3, 12), where x is kg and y is £. What is the cost per kg? What do 5 kg cost?", "a": "£4 per kg, £20"}],
     "red": [
       {"q": "Line A shows x : y = 2 : 5 and line B shows x : y = 3 : 7. Which line is steeper?", "a": "A: 2.5, B: about 2.33. Line A"},
       {"q": "The points (2, 7) and (6, 21) lie on a line through the origin. Find the gradient, and find x when y = 35.", "a": "Gradient 3.5. 35 ÷ 3.5 = 10"},
       {"q": "A taxi charges a £3 fixed fee plus £2 per mile. Find the cost of 2 miles and of 4 miles. Are miles and cost in equal proportion?", "a": "£7 and £11. No: double the miles doesn't double the cost, and the line doesn't go through (0, 0)"}]},
    "graph": {"tier": "green", **grid(5, 15, [(3, "accent3", "", 0, 0)], [(1, 3, "accent1", ""), (2, 6, "accent1", "")])}},
   "problem": {"title": "Which hose is faster?",
    "context": "Ella is filling a 150 litre paddling pool. Hose A fills 30 litres every 4 minutes. The graph shows how Hose B fills.",
    "question": "(a) Which hose fills faster? (b) How long would the faster hose take to fill the pool on its own?",
    "think": ["How can you find the litres per minute for each hose?", "On the graph, which point can you read exactly?", "Once you know the rate, how do you get to 150 litres?"],
    "graph": grid(10, 70, [(6.25, "accent3", "Hose B", 8.3, 56)], [(8, 50, "accent1", "(8, 50)")], ys=5, xt="minutes", yt="litres", ylab=10),
    "answer": ["(a) Hose A: 30 ÷ 4 = 7.5 litres per minute. Hose B: the graph goes through (8, 50), so 50 ÷ 8 = 6.25 litres per minute. Hose A is faster.",
               "(b) 150 ÷ 7.5 = 20 minutes (or: 30 litres every 4 minutes, and 150 is 5 × 30, so 5 × 4 = 20 minutes).",
               "Compare the rates, not one amount: after 8 minutes, A gives 60 litres and B gives 50."],
    "notes": "Push for the unit rate from both representations. Strong students: draw Hose A's line on the same grid and compare steepness."},
   "hinge": {"q": "Which set of ratios would NOT make a straight line through the origin?", "opts": ["1 : 2, 2 : 4, 3 : 6", "2 : 5, 4 : 10, 6 : 15", "1 : 3, 2 : 5, 3 : 7", "3 : 1, 6 : 2, 9 : 3"], "ans": "C", "fs": "28",
    "why": ["All equivalent to 1 : 2", "All equivalent to 2 : 5", "✓ These add 1 and 2 each time: not equivalent, so not a line through the origin", "All equivalent to 3 : 1"],
    "notes": "C goes up steadily but isn't equal proportion (it's y = 2x + 1). Ask: what is y when x = 0?"}}],
 "tiered": {
  "bronze": [["LO1", "A pump moves 20 litres in 4 minutes. How many litres per minute?", "5"],
             ["LO1", "5 apples cost £1.50. How much does 1 apple cost?", "30p"],
             ["LO2", "Write three points for the ratio x : y = 1 : 4.", "e.g. (1, 4), (2, 8), (3, 12)"],
             ["LO2", "Graph 1 shows the ratio 2 : 5. What is y when x = 4?", "10"],
             ["LO1", "A car uses 4 litres of fuel every 50 miles. How much fuel does it use for 150 miles?", "12 litres"]],
  "silver": [["LO1", "7 m of wire costs £10.50. How much do 4 m cost?", "£1.50 a metre: £6"],
             ["LO1", "Shop A sells 5 pens for £2. Shop B sells 8 pens for £3.40. Which is better value?", "A: 40p each, B: 42.5p each. Shop A"],
             ["LO2", "Is (15, 9) on the line for the ratio x : y = 5 : 3?", "Yes: × 3"],
             ["LO2", "A line goes through (0, 0) and (5, 8). What is its gradient?", "8 ÷ 5 = 1.6"],
             ["LO1", "£4 buys 5 US dollars. How many dollars does £36 buy?", "× 9: 45 dollars"]],
  "gold": [["LO2", "Line A goes through (0, 0) and (4, 9). Line B goes through (0, 0) and (5, 11). Which is steeper?", "A: 2.25, B: 2.2. Line A"],
           ["LO1", "A recipe for 8 people needs 600 g of flour. What is the largest number of people 1 kg of flour can feed?", "75 g each: 13 people"],
           ["LO2", "The points (3, 5) and (12, y) are on a line through the origin. Find y.", "× 4: y = 20"],
           ["LO1", "Tap A fills 6 litres a minute. Tap B fills 4 litres a minute. How long do both together take to fill 100 litres?", "10 litres a minute: 10 minutes"],
           ["LO2", "Does the straight line through (2, 5) and (6, 15) pass through the origin? Explain.", "Yes: both points are in the ratio 2 : 5, so y = 2.5x"]]},
 "exitA": [{"q": "A printer prints 36 pages in 4 minutes. How many pages does it print in 7 minutes?", "a": "9 a minute: 63 pages"},
           {"q": "A line through the origin shows the ratio x : y = 3 : 7. What is its gradient? Is (12, 28) on the line?", "a": "7/3 (about 2.33). Yes: × 4"}],
 "exitB": [{"q": "A pump moves 45 litres in 5 minutes. How many litres does it move in 8 minutes?", "a": "9 a minute: 72 litres"},
           {"q": "A line through the origin shows the ratio x : y = 4 : 9. What is its gradient? Is (12, 26) on the line?", "a": "9/4 = 2.25. No: × 3 gives (12, 27)"}],
 "plenary": {"q": "Jo says: 'Every straight-line graph shows two quantities in equal proportion.' Is she right? Use the two lines to explain.",
   "follow": "Next unit: real-life graphs. A taxi has a fixed fee as well as a cost per mile. What does that do to its graph?",
   "graph": grid(6, 16, [(2, "accent3", "y = 2x", 4.5, 10.6)], [], ys=1, ylab=2) | {"segs": [{"x1": 0, "y1": 3, "x2": 6, "y2": 15, "color": "accent1"}], "txt": [{"x": 2.2, "y": 9.4, "t": "y = 2x + 3", "color": "accent1"}]},
   "notes": "No: y = 2x + 3 is straight but doesn't go through (0, 0), so x and y aren't in a fixed ratio (1 : 5, 2 : 7, 3 : 9 aren't equivalent). Equal proportion needs a straight line through the origin."},
}
def fix(x):
    if isinstance(x, str):
        x = re.sub(r"(?<![\d.])1 m\b", "1 metre", x); x = re.sub(r"(\d) m\b", r"\1 metres", x)  # "5 m" would be set as algebra
        return re.sub(r"(?<![\d.,/])(\d+)/(\d+)(?![\d/])", lambda m: fr(m.group(1), m.group(2)), x)
    if isinstance(x, list): return [fix(y) for y in x]
    if isinstance(x, dict): return {k: (v if k in ("tag", "lines", "fix") else fix(v)) for k, v in x.items()}
    return x
L = fix(L)
json.dump(L, open("/home/claude/web/u6-l4.json", "w"), ensure_ascii=False, indent=1)
print("ok", sum(len(c["pairs"]) for c in L["cycles"]), "pairs")
