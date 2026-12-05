# L11 content: Equation of a line (3). Horizontal and vertical lines; identify, compare and interpret. Writes l11.json.
import json
TR = {
 "Horizontal": {"ar":"أفقي","bn":"অনুভূমিক","zh":"水平","fr":"Horizontal(e)","pl":"Poziomy","pt":"Horizontal","ro":"Orizontal","es":"Horizontal","tr":"Yatay","uk":"Горизонтальний","ur":"افقی"},
 "Vertical": {"ar":"رأسي (عمودي)","bn":"উল্লম্ব","zh":"竖直（垂直）","fr":"Vertical(e)","pl":"Pionowy","pt":"Vertical","ro":"Vertical","es":"Vertical","tr":"Dikey","uk":"Вертикальний","ur":"عمودی"},
 "Undefined": {"ar":"غير معرّف","bn":"অসংজ্ঞায়িত","zh":"无定义","fr":"Non défini","pl":"Nieokreślony","pt":"Indefinido","ro":"Nedefinit","es":"Indefinido","tr":"Tanımsız","uk":"Невизначений","ur":"غیر متعین"},
 "Steepness": {"ar":"درجة الانحدار","bn":"খাড়াভাব","zh":"陡峭程度","fr":"Inclinaison (raideur)","pl":"Stromość","pt":"Inclinação","ro":"Înclinare (abruptețe)","es":"Inclinación","tr":"Diklik","uk":"Крутизна","ur":"ڈھلوان کی شدت"},
 "Rate of change": {"ar":"معدل التغير","bn":"পরিবর্তনের হার","zh":"变化率","fr":"Taux de variation","pl":"Tempo zmian","pt":"Taxa de variação","ro":"Rata de variație","es":"Tasa de cambio","tr":"Değişim oranı","uk":"Швидкість зміни","ur":"تبدیلی کی شرح"},
}
blank = {"lines": []}
GYM = {"xr": [0, 12, 1], "yr": [0, 72, 6], "yLabelStep": 12, "xLabelStep": 2, "xTitle": "visits", "yTitle": "cost (£)",
       "lines": [{"m": 6, "c": 0, "label": "A", "lx": 8.9, "ly": 60, "width": 3}, {"m": 3, "c": 18, "color": "accent3", "label": "B", "lx": 10.9, "ly": 57, "width": 3}, {"m": 0, "c": 40, "color": "accent2", "label": "C", "lx": 0.4, "ly": 44, "width": 3}]}
d = {
 "id": "L11", "unit": "Year 8 · Linear graphs",
 "title": "Horizontal, vertical and real-life lines",
 "objectives": [
  {"n": 1, "short": "Horizontal and vertical lines", "head": "Gradients of horizontal and vertical lines", "text": "I can find the gradient and equation of horizontal and vertical lines.", "pos": "Understand the gradient of a horizontal line is 0 and of a vertical line is infinite (undefined)", "cycle": "Part 1"},
  {"n": 2, "short": "Identify, compare, interpret", "head": "Identify, compare and interpret equations", "text": "I can write the equation of a line from its graph, compare how steep lines are, and say what m and c mean in real life.", "pos": "Be able to identify the equation of a linear graph (with comparing linear graphs and connecting them to real-life situations)", "cycle": "Part 2"},
 ],
 "timing": [["0–5","Do Now"],["5–9","Key words and explore"],["9–23","Part 1: horizontal and vertical lines"],["23–39","Part 2: identify, compare, interpret (with problem solving)"],["39–54","Tiered practice"],["54–58","Exit ticket A and self-mark"],["58–60","Plenary"]],
 "pace": {"donow":[0,5],"obj":[5,6],"kw":[6,8],"explore":[8,9],"p1":[9,23],"p2":[23,39],"tier":[39,54],"exit":[54,58],"plen":[58,60]},
 "resources": "squared paper, rulers, Exit ticket B slips.",
 "prereq": [
  {"title": "Find a gradient from two points", "remind": "Gradient is the change in y divided by the change in x.", "formula": r"\text{gradient} = \dfrac{\text{change in } y}{\text{change in } x}", "eg": "(1, 3) to (3, 11): change in y 8, change in x 2", "egTex": r"\dfrac{8}{2} = 4", "graph": {"xr": [-1, 5, 1], "yr": [-1, 12, 1], "yLabelStep": 2, "lines": [{"m": 4, "c": -1}], "pts": [{"x": 1, "y": 3}, {"x": 3, "y": 11}], "tris": [{"x1": 1, "y1": 3, "x2": 3, "y2": 11, "runL": "2", "riseL": "8"}]}},
  {"title": "Read m and c from y = mx + c", "remind": "m multiplies x (sign included). c is the number on its own.", "eg": "y = 5 − 2x: m = −2 and c = 5"},
  {"title": "Substitute into an equation", "remind": "Replace the letter with the number, then work it out.", "eg": "C = 2d + 3 when d = 4:\nC = 2 × 4 + 3 = 11"},
 ],
 "explore": {"title": "the steepness explorer", "intro": "Drag P and Q to make lines of every steepness, then open the real-life tab. Work through the challenges. They tick off when your line is right.", "prompts": ["Drag Q until the line is flat. What are the rise and the gradient?", "Make the line vertical. Why does the gradient say undefined?", "Real-life tab: change the fixed charge. What happens to the line? What about the price per mile?", "When is each taxi firm cheaper? How can you tell from the graph?"]},
 "keywords": [
  {"word": "Horizontal", "meaning": "Goes straight across. Every point has the same y-coordinate, and the gradient is 0.", "eg": "y = 4", "match": "Goes straight across: every point has the same y, gradient 0."},
  {"word": "Vertical", "meaning": "Goes straight up and down. Every point has the same x-coordinate.", "eg": "x = −2", "match": "Goes straight up and down: every point has the same x."},
  {"word": "Undefined", "meaning": "Has no answer. A vertical line's gradient is undefined: the run is 0, and you can't divide by 0.", "eg": "5 ÷ 0 has no answer", "match": "Has no answer, like dividing by 0."},
  {"word": "Steepness", "meaning": "How steep a line is: the size of the gradient, ignoring its sign.", "eg": "y = −5x is steeper than y = 3x", "match": "The size of the gradient, ignoring its sign."},
  {"word": "Rate of change", "meaning": "How much one amount changes for each 1 of another. In real life, it's the gradient.", "eg": "C = 2d + 3: £2 for each mile", "match": "How much one amount changes for each 1 of another."},
 ],
 "doNow": [
  {"tag": "YESTERDAY · L10 The equation y = mx + c", "q": "Write the gradient m and the y-intercept c of y = 5 − 2x.", "a": "m = −2, c = 5"},
  {"tag": "LAST WEEK · L7 Gradient", "q": "Find the gradient of the line through (1, 3) and (3, 11).", "a": "8 ÷ 2 = 4"},
  {"tag": "LAST MONTH · Inequalities L3", "q": "If x > 4, what can you say about x + 3?", "a": "x + 3 > 7"},
  {"tag": "LAST YEAR · Y7 Negatives L11", "q": "−6 × 7 = −42. Write a division fact from the same fact family.", "a": "−42 ÷ 7 = −6 (or −42 ÷ −6 = 7)"},
 ],
 "cycles": [
  {
   "short": "Horizontal and vertical lines", "title": "Gradients of horizontal and vertical lines", "los": "Objective 1", "sectionAnim": "flat",
   "concept": {"title": "Flat lines and straight-up lines",
     "points": ["Every point on y = 3 has y-coordinate 3. The rise is 0, so the gradient is 0 ÷ run = 0.", "Every point on x = −2 has x-coordinate −2. The run is 0, and you can't divide by 0.", "Gradients 1, 10, 100, 1000… get steeper and steeper, but never reach vertical."],
     "key": "Horizontal line y = k: gradient 0. Vertical line x = k: gradient undefined (infinitely steep), so it can't be written as y = mx + c.",
     "graph": {"lines": [{"m": 0, "c": 3, "label": "y = 3", "lx": 1.6, "ly": 3.5}, {"vx": -2, "color": "accent3", "label": "x = −2", "lx": -1.8, "ly": -3.6}], "pts": [{"x": -4, "y": 3}, {"x": 1, "y": 3}, {"x": 4, "y": 3}, {"x": -2, "y": -2, "color": "accent3"}, {"x": -2, "y": 1, "color": "accent3"}]},
     "notes": "Ask: what do the three points on y = 3 have in common? And the points on x = −2? Then: what's 5 ÷ 0? Push on why there's no answer."},
   "pairs": [
    {"change": "a horizontal line lower down, with negative coordinates.",
     "method": {"title": "Equation of a horizontal line", "steps": [["Find the rise between the two points.", "4 − 4 = 0"], ["Find the run.", "2 − (−3) = 5"], ["Gradient = rise ÷ run.", "0 ÷ 5 = 0"], ["Gradient 0 means horizontal: every point has the same y.", "y = 4"]]},
     "ido": {"q": "Find the gradient and the equation of the line through (−3, 4) and (2, 4).", "steps": ["rise = 4 − 4 = 0", "run = 2 − (−3) = 5", "gradient = 0 ÷ 5 = 0", "horizontal, every y is 4: y = 4"]},
     "wedo": {"q": "Find the gradient and the equation of the line through (−1, −2) and (5, −2).", "steps": ["rise = 0, run = 6", "gradient = 0", "y = −2"]}},
    {"change": "a vertical line on the other side of the y-axis.",
     "method": {"title": "Equation of a vertical line", "steps": [["Find the rise between the two points.", "4 − (−1) = 5"], ["Find the run.", "3 − 3 = 0"], ["You can't divide by 0, so the gradient is undefined.", "5 ÷ 0: undefined"], ["Undefined means vertical: every point has the same x.", "x = 3"]]},
     "ido": {"q": "Find the gradient and the equation of the line through (3, −1) and (3, 4).", "steps": ["rise = 4 − (−1) = 5", "run = 3 − 3 = 0", "5 ÷ 0: undefined", "vertical, every x is 3: x = 3"]},
     "wedo": {"q": "Find the gradient and the equation of the line through (−4, −3) and (−4, 4).", "steps": ["rise = 7, run = 0", "gradient undefined", "x = −4"]}},
    {"change": "both lines in different places, so they meet somewhere else.",
     "method": {"title": "Read horizontal and vertical lines from a graph", "steps": [["Horizontal: read where it crosses the y-axis.", "P crosses at (0, 2): y = 2"], ["Vertical: read where it crosses the x-axis.", "Q crosses at (−3, 0): x = −3"], ["They meet where x is the vertical's number and y is the horizontal's.", "(−3, 2)"]]},
     "ido": {"q": "Write the equations of lines P and Q on the grid. Where do they meet?", "graph": {"lines": [{"m": 0, "c": 2, "label": "P", "lx": 3.6, "ly": 2.5}, {"vx": -3, "color": "accent3", "label": "Q", "lx": -2.7, "ly": -3.8}]}, "steps": ["P is horizontal through (0, 2): y = 2", "Q is vertical through (−3, 0): x = −3", "they meet at (−3, 2)"]},
     "wedo": {"q": "Write the equations of lines R and S on the grid. Where do they meet?", "graph": {"lines": [{"m": 0, "c": -1, "label": "R", "lx": 1.4, "ly": -0.45}, {"vx": 4, "color": "accent3", "label": "S", "lx": 4.3, "ly": 3.8}]}, "steps": ["R: y = −1", "S: x = 4", "meet at (4, −1)"]}},
   ],
   "cloze": {"text": "Every point on a {horizontal} line has the same {y}-coordinate, so its equation is y = k and its gradient is {0}. Every point on a vertical line has the same {x}-coordinate, so its equation is x = k. Its run is 0 and you can't divide by 0, so its gradient is {undefined}.", "extra": ["vertical", "1", "negative"]},
   "mcqs": [
    {"q": "What is the gradient of y = −6?", "opts": ["−6", "0", "Undefined", "6"], "ans": "B", "why": ["That's where it crosses the y-axis", "Horizontal: rise 0, so gradient 0 ✓", "That's a vertical line", "Reads the number as the gradient"], "notes": "A and D read the constant as the gradient; C mixes up horizontal and vertical."},
    {"q": "Which is the equation of the vertical line through (4, 1)?", "opts": ["y = 4", "x = 1", "x = 4", "y = 1"], "ans": "C", "why": ["Right number, wrong letter", "Wrong coordinate", "Every point has x = 4 ✓", "That's the horizontal line through (4, 1)"], "notes": "A swaps the letter; B uses the wrong coordinate; D is the horizontal line."},
   ],
   "miscons": [
    {"who": "Ruby", "task": "Find the gradient and the equation of the line through (2, 1) and (2, 6).", "lines": ["rise = 6 − 1 = 5", "run = 2 − 2 = 0", "gradient = 5 ÷ 0 = 0", "gradient 0 means horizontal", "answer: gradient 0, y = 1"], "wrong": 2, "why": "You can't divide by 0: 5 ÷ 0 has no answer, so the gradient is undefined. Lines 4 and 5 follow from this mistake.", "fix": ["5 ÷ 0: undefined", "both points have x = 2, so the line is vertical", "answer: gradient undefined, x = 2"], "notes": "Ask: what number times 0 gives 5? There isn't one, which is why 5 ÷ 0 has no answer."},
   ],
   "activity": {"title": "Horizontal and vertical lines", "mins": 6,
     "tiers": {
      "green": [
       {"q": "The points (−2, 3), (0, 3) and (5, 3) are all on one line. What do they have in common? Write the equation of the line.", "a": "Every y-coordinate is 3: y = 3"},
       {"q": "The points (−1, 0), (−1, 4) and (−1, −2) are all on one line. Write its equation.", "a": "Every x-coordinate is −1: x = −1"},
       {"q": "What is the gradient of y = 7? Use the rise between (0, 7) and (2, 7).", "a": "Rise 0, run 2: gradient 0"},
      ],
      "yellow": [
       {"q": "Write the equation of the line through (1, 6) and (4, 6).", "a": "y = 6"},
       {"q": "Write the equation of the line through (−3, 2) and (−3, −5). What is its gradient?", "a": "x = −3; gradient undefined"},
       {"q": "Write the equations of lines P and Q on the grid. Where do they meet?", "qText": "Line P is horizontal through (0, 3). Line Q is vertical through (−2, 0). Write their equations. Where do they meet?", "a": "P: y = 3, Q: x = −2; they meet at (−2, 3)"},
      ],
      "red": [
       {"q": "A rectangle has corners (−2, 1), (4, 1), (4, 5) and (−2, 5). Write the equations of its four sides.", "a": "Bottom y = 1, top y = 5, left x = −2, right x = 4"},
       {"q": "Write the line through (2, 7) that is parallel to y = −3, and the line through (2, 7) that is perpendicular to it.", "a": "Parallel: y = 7. Perpendicular: x = 2"},
       {"q": "Which is steeper: y = 5x or x = 5? Explain.", "a": "x = 5: it's vertical, steeper than any line with a gradient"},
      ]},
     "graph": {"tier": "yellow", "lines": [{"m": 0, "c": 3, "label": "P", "lx": 3.6, "ly": 3.5}, {"vx": -2, "color": "accent3", "label": "Q", "lx": -1.7, "ly": -3.8}]}},
   "hinge": {"q": "What is the gradient of the line through (2, −1) and (2, 5)?", "opts": ["0", "6", "Undefined", "2"], "ans": "C", "fs": 26, "why": ["Divided by 0 and called it 0", "That's only the rise", "✓ run 0: the vertical line x = 2", "Read the x-coordinate"], "notes": "Reteach with Ruby's working if more than a quarter miss it: run = 0, and 6 ÷ 0 has no answer."},
  },
  {
   "short": "Identify, compare, interpret", "title": "Identify, compare and interpret equations", "los": "Objective 2", "sectionAnim": "compare",
   "concept": {"title": "Read it, compare it, use it",
     "points": ["Identify: read c where the line crosses the y-axis, then find m with a triangle.", "Compare: steepness is the size of m. The sign only gives the direction, so −5 is steeper than 3.", "Real life: m is a rate (£ per mile) and c is the starting amount (a fixed charge)."],
     "key": "Bigger size of m: steeper. Same m: parallel. In real life, m is the rate of change and c is the starting value.",
     "graph": {"lines": [{"m": 3, "c": 1, "label": "A", "lx": 1.5, "ly": 4.6}, {"m": -5, "c": 0, "color": "accent3", "label": "B", "lx": -1.4, "ly": 4.6}, {"m": 0.5, "c": -3, "color": "accent2", "label": "C", "lx": 2.6, "ly": -2.7}], "pts": [{"x": 0, "y": 1}, {"x": 0, "y": 0, "color": "accent3"}, {"x": 0, "y": -3, "color": "accent2"}]},
     "notes": "Ask: A is y = 3x + 1, B is y = −5x, C is y = ½x − 3. Which is steepest? Most say A at first. Then ask what −5 means: 5 down for every 1 across."},
   "pairs": [
    {"change": "a negative, steeper gradient and a positive intercept.",
     "method": {"title": "Write the equation of a line from its graph", "steps": [["Read c where the line crosses the y-axis.", "(0, −1), so c = −1"], ["Draw a triangle between two grid points on the line.", "2 across, 4 up"], ["m = rise ÷ run. Going down means negative.", "m = 4 ÷ 2 = 2"], ["Put m and c into y = mx + c.", "y = 2x − 1"]]},
     "ido": {"q": "Write the equation of line A.", "graph": {"lines": [{"m": 2, "c": -1, "label": "A", "lx": 2.9, "ly": 3.6}], "pts": [{"x": 0, "y": -1}, {"x": 2, "y": 3}]}, "steps": ["crosses at (0, −1): c = −1", "2 across, 4 up: m = 4 ÷ 2 = 2", "y = 2x − 1"]},
     "wedo": {"q": "Write the equation of line B.", "graph": {"lines": [{"m": -4, "c": 2, "color": "accent3", "label": "B", "lx": -1.2, "ly": 4.4}], "pts": [{"x": 0, "y": 2, "color": "accent3"}, {"x": 1, "y": -2, "color": "accent3"}]}, "steps": ["c = 2", "1 across, 4 down: m = −4", "y = −4x + 2"]}},
    {"change": "a vertical line in the list, and fractions.",
     "method": {"title": "Compare how steep lines are", "steps": [["Write the gradient of each line.", "3, −5, ½, 0"], ["Ignore the signs: compare the sizes.", "3, 5, ½, 0"], ["Horizontal (gradient 0) is the least steep. Vertical is the steepest of all.", "y = 2 first"], ["Order by size.", "y = 2, y = ½x + 4, y = 3x + 1, y = −5x"]]},
     "ido": {"q": "Order from least steep to steepest: y = 3x + 1, y = −5x, y = ½x + 4, y = 2.", "steps": ["gradients 3, −5, ½, 0", "sizes 3, 5, ½, 0", "y = 2, y = ½x + 4, y = 3x + 1, y = −5x"]},
     "wedo": {"q": "Order from least steep to steepest: y = −2x, y = 4x − 3, y = −⅓x + 1, x = 3.", "steps": ["sizes 2, 4, ⅓, and x = 3 is vertical", "y = −⅓x + 1, y = −2x, y = 4x − 3, x = 3"]}},
    {"change": "a different job, with bigger numbers and hours instead of miles.",
     "method": {"title": "Write a real-life equation", "steps": [["Find the amount paid once, at the start: that's c.", "£3 fixed charge: c = 3"], ["Find the rate (per mile, per hour): that's m.", "£2 per mile: m = 2"], ["Write the equation using the real letters.", "C = 2d + 3"], ["Say what m and c mean in words.", "£2 for each mile; £3 to start"]]},
     "ido": {"q": "A taxi charges £3 plus £2 per mile. Write an equation for the cost C of a d-mile journey. What do m and c mean?", "steps": ["C = 2d + 3", "m = 2: £2 for each mile", "c = 3: the £3 fixed charge"]},
     "wedo": {"q": "A plumber charges £40 plus £25 per hour. Write an equation for the cost C of an h-hour job. What do m and c mean?", "steps": ["C = 25h + 40", "m = 25: £25 per hour", "c = 40: the £40 call-out charge"]}},
   ],
   "cloze": {"text": "To compare lines, look at the {gradient}. The bigger its size, the {steeper} the line; a {negative} gradient just means it goes down. In a real-life equation like C = 2d + 3, the 2 is the {rate} (£2 per mile) and the 3 is the {starting} amount.", "extra": ["y-intercept", "flatter", "positive"]},
   "mcqs": [
    {"q": "Which line is steepest?", "opts": ["y = 3x + 1", "y = −5x", "y = ½x + 4", "y = 2"], "ans": "B", "why": ["3 is smaller than 5", "Size 5 is the biggest ✓", "½ is shallow", "Horizontal: gradient 0"], "notes": "A means the student thinks the sign matters for steepness."},
    {"q": "A gym costs C = 6v + 15, where v is the number of visits. What does the 6 represent?", "opts": ["The joining fee", "The cost per visit", "The number of visits", "The total cost"], "ans": "B", "why": ["That's c, the 15", "m is the rate: £6 for each visit ✓", "That's v", "That's C"], "notes": "A swaps m and c; C and D confuse the gradient with a variable."},
   ],
   "miscons": [
    {"who": "Noah", "task": "A phone contract costs C = 0.1t + 12, where t is the number of texts. What does the 12 mean? Find the cost for 50 texts.", "lines": ["C = 0.1t + 12", "the 12 is the gradient", "so each text costs £12", "50 texts: 50 × 12 = £600", "answer: £600"], "wrong": 1, "why": "The gradient multiplies t, so it's 0.1. The 12 is c: it's paid once, a fixed £12 a month. Lines 3 to 5 follow from this mistake.", "fix": ["each text costs £0.10; £12 is the fixed charge", "C = 0.1 × 50 + 12 = 5 + 12", "answer: £17"], "notes": "Ask: which number is attached to t? Does £600 sound sensible for a phone bill?"},
   ],
   "activity": {"title": "Identify, compare, interpret", "mins": 6,
     "tiers": {
      "green": [
       {"q": "Which is steeper: y = 2x or y = 5x?", "a": "y = 5x: 5 is bigger than 2"},
       {"q": "A taxi costs C = 2d + 3, where d is miles. Which number is the cost per mile?", "a": "2: £2 per mile"},
       {"q": "A taxi costs C = 2d + 3. What does a 4-mile journey cost?", "a": "2 × 4 + 3 = £11"},
      ],
      "yellow": [
       {"q": "Order from least steep to steepest: y = 3x, y = −4x + 1, y = ½x.", "a": "y = ½x, y = 3x, y = −4x + 1"},
       {"q": "Write the equation of line A on the grid.", "qText": "Line A goes through (0, −1) and (2, 3). Write its equation.", "a": "y = 2x − 1"},
       {"q": "A gym charges C = 4v + 20, where v is the number of visits. What do the 4 and the 20 mean?", "a": "£4 for each visit; £20 joining fee"},
      ],
      "red": [
       {"q": "Line B goes through (0, 2) and (4, 0). Write its equation. Is it perpendicular to y = 2x − 1?", "a": "y = −½x + 2. Yes: 2 × (−½) = −1"},
       {"q": "A phone contract is £15 a month plus 10p a text. Write the equation for the cost C in pounds. How many texts can you send for £20?", "a": "C = 0.1t + 15; £5 left buys 50 texts"},
       {"q": "Plan A: C = 5v + 20. Plan B: C = 9v. Which plan is cheaper for 3 visits? For 6 visits?", "a": "3 visits: B (£27; A is £35). 6 visits: A (£50; B is £54)"},
      ]},
     "graph": {"tier": "yellow", "lines": [{"m": 2, "c": -1, "label": "A", "lx": 2.9, "ly": 3.6}], "pts": [{"x": 0, "y": -1}, {"x": 2, "y": 3}]}},
   "problem": {"title": "The cheapest gym", "context": "Three gym plans are shown on the graph. Plan A: pay for each visit. Plan B: a joining fee, then a lower price per visit. Plan C: one price for the month, however often you go.", "question": "(a) Jo goes to the gym 10 times a month. Which plan is cheapest for Jo? (b) Sam says Plan B is never the cheapest, for anyone. Is Sam right? Find the number of visits where Plan B is the cheapest.", "think": ["What is the gradient of Plan C, and what does that tell you?", "Can you write each plan as an equation? Read c and the cost per visit from the graph.", "Plan B has to beat both other plans. Check whole numbers of visits near where the lines cross."], "graph": GYM,
     "answer": ["Equations from the graph: A is C = 6v, B is C = 3v + 18, C is C = 40 (gradient 0: the cost doesn't change).", "(a) 10 visits: A costs £60, B costs £48, C costs £40. Plan C is cheapest.", "(b) B beats A when 3v + 18 < 6v, so after 6 visits. B beats C when 3v + 18 < 40, so up to 7 visits.", "7 visits: A £42, B £39, C £40. Plan B is cheapest only at 7 visits, so Sam is wrong."]},
   "hinge": {"q": "A candle's height is h = 20 − 2t cm, where t is the number of hours it has burned. What does the 20 represent?", "opts": ["How fast it burns", "Its height at the start", "Hours until it burns out", "Its height after 2 hours"], "ans": "B", "fs": 22, "why": ["That's the 2 (the rate)", "✓ c is the starting amount, when t = 0", "That's 10 hours", "That's 16 cm"], "notes": "A new context on purpose, so students apply 'c is the starting amount' rather than recall the taxi answer."},
  },
 ],
 "tiered": {
  "bronze": [
   ["LO1", "Write the gradient of y = 4, y = −2, x = 3 and x = −1.", "0, 0, undefined, undefined"],
   ["LO1", "Write the equation of the line through (1, 5) and (4, 5), and the line through (−2, 1) and (−2, 6).", "y = 5; x = −2"],
   ["LO1", "Write the equations of lines C and D on the practice graphs.", "C: y = −3. D: x = 4"],
   ["LO2", "Write the equation of line A on the practice graphs.", "y = 2x − 1"],
   ["LO2", "A taxi charges £3 plus £2 a mile. Write the equation. What do the 3 and the 2 mean?", "C = 2d + 3. The 3 is the fixed £3 charge; the 2 is £2 per mile"],
  ],
  "silver": [
   ["LO2", "Write the equations of lines A, B, E and F on the practice graphs. Which two are parallel? Which two are perpendicular?", "A: y = 2x − 1. B: y = −½x + 2. E: y = 2x + 3. F: y = −3x + 1. Parallel: A and E. Perpendicular: A and B (and E and B)"],
   ["LO2", "Order from least steep to steepest: y = 3x, y = −4x + 1, y = ½x, y = 5, x = 2.", "y = 5, y = ½x, y = 3x, y = −4x + 1, x = 2"],
   ["LO2", "Plan A: C = 5v + 20. Plan B: C = 9v. Plan C: C = 40. Which is cheapest for 3 visits? For 6 visits?", "3 visits: B (£27). 6 visits: C (£40)"],
   ["LO2", "A phone contract is £15 a month plus 10p a text. Write the equation. What are m and c here?", "C = 0.1t + 15. m = £0.10 per text; c = the £15 monthly charge"],
   ["LO1", "Lewis says the gradient of x = 3 is 0 \"because it doesn't slope\". Explain why he is wrong.", "Gradient 0 means horizontal. x = 3 is vertical: the run is 0, so the gradient is rise ÷ 0, which is undefined"],
  ],
  "gold": [
   ["LO2", "Write the equations of all six practice lines, then every parallel and perpendicular pair, including any the gradient rule can't show.", "A: y = 2x − 1, B: y = −½x + 2, C: y = −3, D: x = 4, E: y = 2x + 3, F: y = −3x + 1. Parallel: A and E. Perpendicular: A and B, E and B, and C and D (horizontal and vertical, which the gradient rule can't show because D has no gradient)"],
   ["LO2", "Plan A: C = 5v + 20. Plan B: C = 9v. Plan C: C = 40. For how many visits is each plan cheapest? Is any plan never the cheapest?", "0 to 4 visits: B. 5 or more visits: C. A is never the cheapest (at 4 visits it ties with C at £40, but B is £36)"],
   ["LO1", "Write the gradients of y = x, y = 10x, y = 100x and y = 1000x. Why do some people call the gradient of a vertical line infinite, and why do mathematicians say undefined?", "1, 10, 100, 1000. The gradient grows without limit as the line nears vertical, so vertical is 'infinitely steep'; but infinity isn't a number and rise ÷ 0 can't be worked out, so it's undefined"],
   ["LO2", "A cyclist starts 5 km from home and rides away at 12 km per hour. Write d in terms of t. What would a horizontal section on her graph mean? Why can't there be a vertical one?", "d = 12t + 5. Horizontal: she has stopped. Vertical: her distance would change with no time passing, which is impossible"],
   ["LO1", "One line passes through (−3, 4) and (5, 4). Another passes through (1, −2) and (1, 6). Write both equations and find where they meet.", "y = 4 and x = 1; they meet at (1, 4)"],
   ["LO1", "Write the equations of the four lines that make a square of side 4 with one corner at (1, 1), drawn above and to the right of it.", "y = 1, y = 5, x = 1, x = 5"],
  ],
 },
 "exitAGraph": {"lines": [{"m": 3, "c": -1, "label": "L", "lx": 1.9, "ly": 3.6}], "pts": [{"x": 0, "y": -1}, {"x": 1, "y": 2}]},
 "exitBGraph": {"lines": [{"m": -2, "c": 4, "color": "accent3", "label": "L", "lx": 3.2, "ly": -1.2}], "pts": [{"x": 0, "y": 4, "color": "accent3"}, {"x": 2, "y": 0, "color": "accent3"}]},
 "exitA": [
  {"q": "Line P goes through (−3, 4) and (5, 4). Line Q goes through (2, −1) and (2, 6). Write the equation and the gradient of each line.", "a": "P: y = 4, gradient 0. Q: x = 2, gradient undefined"},
  {"q": "Write the equation of line L on the grid. Is it steeper than y = −2x + 5? Explain.", "qText": "Line L goes through (0, −1) and (1, 2). Write its equation. Is it steeper than y = −2x + 5? Explain.", "a": "y = 3x − 1. Yes: 3 is bigger than 2 (the sign of −2 only gives the direction)"},
 ],
 "exitB": [
  {"q": "Line R goes through (−2, −3) and (6, −3). Line S goes through (−4, 1) and (−4, 5). Write the equation and the gradient of each line.", "a": "R: y = −3, gradient 0. S: x = −4, gradient undefined"},
  {"q": "Write the equation of line L on the grid. Is it steeper than y = 3x − 1? Explain.", "qText": "Line L goes through (0, 4) and (2, 0). Write its equation. Is it steeper than y = 3x − 1? Explain.", "a": "y = −2x + 4. No: 2 is smaller than 3"},
 ],
 "plenary": {"q": "What does a gradient of 0 mean on a cost graph? Could a cost graph ever be vertical?", "follow": "Which gym plan had a gradient of 0, and who should choose it?", "graph": GYM, "notes": "Gradient 0: the cost doesn't change, like Plan C. Vertical: the cost would change with no visits at all, which makes no sense, so no."},
}
for k in d["keywords"]: k["tr"] = TR[k["word"]]
json.dump(d, open("/home/claude/web/l11.json", "w"), ensure_ascii=False)
print("ok", len(json.dumps(d)))
