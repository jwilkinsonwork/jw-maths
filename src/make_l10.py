# L10 content: Equation of a line (2), y = mx + c. Writes l10.json.
import json
G = lambda **k: k
TR = {
 "Gradient": {"ar":"الميل","bn":"ঢাল","zh":"斜率","fr":"Pente (coefficient directeur)","pl":"Współczynnik kierunkowy (nachylenie)","pt":"Declive (inclinação)","ro":"Panta","es":"Pendiente","tr":"Eğim","uk":"Кутовий коефіцієнт (нахил)","ur":"ڈھلوان"},
 "y-intercept": {"ar":"المقطع الصادي","bn":"y-অক্ষের ছেদবিন্দু","zh":"y轴截距","fr":"Ordonnée à l'origine","pl":"Punkt przecięcia z osią y","pt":"Ordenada na origem","ro":"Intersecția cu axa Oy","es":"Ordenada en el origen","tr":"y-kesişim noktası","uk":"Точка перетину з віссю y","ur":"y محور کا قطع"},
 "Coefficient": {"ar":"المعامل","bn":"সহগ","zh":"系数","fr":"Coefficient","pl":"Współczynnik","pt":"Coeficiente","ro":"Coeficient","es":"Coeficiente","tr":"Katsayı","uk":"Коефіцієнт","ur":"ضریب"},
 "Linear equation": {"ar":"معادلة خطية","bn":"রৈখিক সমীকরণ","zh":"一次方程（直线方程）","fr":"Équation linéaire","pl":"Równanie liniowe","pt":"Equação linear","ro":"Ecuație liniară","es":"Ecuación lineal","tr":"Doğrusal denklem","uk":"Лінійне рівняння","ur":"خطی مساوات"},
 "Plot": {"ar":"عيّن النقطة","bn":"বিন্দু স্থাপন করা","zh":"描点","fr":"Placer un point","pl":"Zaznaczyć punkt","pt":"Marcar um ponto","ro":"A reprezenta un punct","es":"Representar un punto","tr":"Noktayı işaretlemek","uk":"Позначити точку","ur":"نقطہ لگانا"},
}
blank = {"lines": []}
d = {
 "id": "L10", "unit": "Year 8 · Linear graphs",
 "title": "The equation y = mx + c",
 "objectives": [
  {"n": 1, "short": "Identify m and c", "head": "Identify the gradient and y-intercept", "text": "I can read the gradient and y-intercept from an equation or a graph.", "pos": "Be able to identify the gradient and y-intercept from a linear graph and from a linear equation (relating them to the equation)", "cycle": "Part 1"},
  {"n": 2, "short": "Draw from the equation", "head": "Draw a line from its equation", "text": "I can draw a straight line from its equation without a table of values.", "pos": "Be able to draw a linear graph from its equation", "cycle": "Part 2"},
 ],
 "timing": [["0–5","Do Now"],["5–9","Key words and explore"],["9–23","Part 1: gradient and y-intercept"],["23–39","Part 2: draw from the equation (with problem solving)"],["39–54","Tiered practice"],["54–58","Exit ticket A and self-mark"],["58–60","Plenary"]],
 "pace": {"donow":[0,5],"obj":[5,6],"kw":[6,8],"explore":[8,9],"p1":[9,23],"p2":[23,39],"tier":[39,54],"exit":[54,58],"plen":[58,60]},
 "resources": "squared paper, rulers, Exit ticket B slips.",
 "prereq": [
  {"title": "Find a gradient from a graph", "remind": "Pick two points on the line. Rise is the change in y, run is the change in x.", "formula": r"\text{gradient} = \dfrac{\text{rise}}{\text{run}}", "eg": "(0, 1) to (2, 5): rise 4, run 2", "egTex": r"\dfrac{4}{2} = 2", "graph": {"lines": [{"m": 2, "c": 1}], "tris": [{"x1": 0, "y1": 1, "x2": 2, "y2": 5, "runL": "run 2", "riseL": "rise 4"}], "pts": [{"x": 0, "y": 1}, {"x": 2, "y": 5}]}},
  {"title": "Plot a coordinate", "remind": "(x, y): go across first, then up or down. Negative x is left, negative y is down.", "eg": "(2, −3): 2 right, then 3 down", "graph": {"lines": [], "pts": [{"x": 2, "y": -3, "label": "(2, −3)"}, {"x": -3, "y": 1, "label": "(−3, 1)", "color": "accent3"}]}},
  {"title": "Substitute into an equation", "remind": "Replace x with the number, then work out y.", "eg": "y = 2x + 1 when x = 3:\ny = 2 × 3 + 1 = 7, so (3, 7) is on the line"},
 ],
 "explore": {"title": "the y = mx + c explorer", "intro": "Drag the dots, use the sliders or type an equation. Work through the six challenges. They tick off when your line is right.", "prompts": ["Which number moves the line up and down? Which one turns it?", "How can you tell from the equation where a line crosses the y-axis?", "What do all lines with a negative gradient have in common?", "Challenges 4 and 5: how did you work out the gradient from the two crosses?"]},
 "keywords": [
  {"word": "Gradient", "meaning": "How steep a line is: rise ÷ run. In y = mx + c it is m.", "eg": "y = 3x − 2 has gradient 3"},
  {"word": "y-intercept", "meaning": "Where the line crosses the y-axis, the point (0, c).", "eg": "y = 3x − 2 crosses at (0, −2)"},
  {"word": "Coefficient", "meaning": "The number multiplying a letter.", "eg": "in y = 5 − 4x the coefficient of x is −4", "match": "The number multiplying a letter, sign included."},
  {"word": "Linear equation", "meaning": "An equation whose graph is a straight line.", "eg": "y = 2x + 1", "match": "An equation whose graph is a straight line, such as y = 2x + 1."},
  {"word": "Plot", "meaning": "Mark a point accurately on a grid.", "eg": "plot (0, 1) first, then step with the gradient", "match": "Mark a point accurately on a grid."},
 ],
 "doNow": [
  {"tag": "YESTERDAY · L9 Parallel and perpendicular", "q": "Write the gradient of a line perpendicular to y = 3x + 1.", "a": "−⅓"},
  {"tag": "LAST WEEK · L6 Linear graphs", "q": "Which set of points lies on a straight line? A: (0, 1), (1, 3), (2, 5)  B: (0, 1), (1, 2), (2, 4)", "a": "A: y goes up by 2 every time"},
  {"tag": "LAST MONTH · Inequalities L2", "q": "Does x = −3 satisfy 2x + 5 > 0?", "a": "No: 2 × (−3) + 5 = −1, which is not greater than 0"},
  {"tag": "LAST YEAR · Y7 Negatives L10", "q": "Work out −12 ÷ 4.", "a": "−3"},
 ],
 "cycles": [
  {
   "short": "Gradient and y-intercept", "title": "Gradient and y-intercept", "los": "Objective 1", "sectionAnim": "intercept",
   "concept": {"title": "What do m and c tell you?",
     "points": ["A: y = 2x + 1. B: y = ½x − 3. C: y = −x + 4. D: y = −3x − 2.", "Match each equation to how steep its line is and where it crosses the y-axis (the blue dots).", "On the y-axis x = 0, so y = m × 0 + c = c."],
     "key": "In y = mx + c, m is the gradient and c is the y-intercept: the line crosses the y-axis at (0, c).",
     "graph": {"lines": [{"m": 2, "c": 1, "label": "A", "lx": 1.6, "ly": 4.6}, {"m": 0.5, "c": -3, "label": "B", "lx": 4.3, "ly": -1.6}, {"m": -1, "c": 4, "label": "C", "lx": 4.4, "ly": 0.4}, {"m": -3, "c": -2, "label": "D", "lx": -2.6, "ly": 4.4}], "pts": [{"x": 0, "y": 1, "color": "accent3"}, {"x": 0, "y": -3, "color": "accent3"}, {"x": 0, "y": 4, "color": "accent3"}, {"x": 0, "y": -2, "color": "accent3"}]},
     "notes": "Give pairs a minute to match each equation to its steepness and crossing point before revealing the key idea."},
   "pairs": [
    {"change": "different numbers, and a negative gradient.",
     "method": {"title": "Read m and c from an equation", "steps": [["Check it reads y = mx + c.", "y = 4x − 3"], ["m is the number multiplying x, sign included.", "m = 4"], ["c is the number on its own, sign included.", "c = −3"], ["The line crosses the y-axis at (0, c).", "crosses at (0, −3)"]]},
     "ido": {"q": "Write the gradient and y-intercept of y = 4x − 3.", "steps": ["m multiplies x: m = 4", "c is on its own: c = −3", "crosses the y-axis at (0, −3)"]},
     "wedo": {"q": "Write the gradient and y-intercept of y = −2x + 5.", "steps": ["m = −2", "c = 5", "crosses at (0, 5)"]}},
    {"change": "the terms in a different order, with a hidden 1 and a fraction.",
     "method": {"title": "When the terms are in a different order", "steps": [["Find the x-term and read its coefficient, sign included.", "y = 6 − x: the x-term is −x"], ["−x means −1x.", "m = −1"], ["The number on its own is c.", "c = 6"]]},
     "ido": {"q": "Write the gradient and y-intercept of y = 6 − x.", "steps": ["x-term is −x, so m = −1", "c = 6"]},
     "wedo": {"q": "Write the gradient and y-intercept of y = −4 + ½x.", "steps": ["x-term is ½x, so m = ½", "c = −4"]}},
    {"change": "a line going down, with a different intercept.",
     "method": {"title": "Read m and c from a graph", "steps": [["c: where the line crosses the y-axis.", "crosses at (0, 1), so c = 1"], ["Draw a triangle between two grid points on the line.", "1 across, 2 up"], ["m = rise ÷ run. Going down means negative.", "m = 2 ÷ 1 = 2"], ["Write the equation.", "y = 2x + 1"]]},
     "ido": {"q": "Write the gradient and y-intercept of line L.", "graph": {"lines": [{"m": 2, "c": 1, "label": "L", "lx": 1.7, "ly": 4.6}], "pts": [{"x": 0, "y": 1}, {"x": 1, "y": 3}]}, "steps": ["c = 1", "triangle: 1 across, 2 up, so m = 2", "y = 2x + 1"]},
     "wedo": {"q": "Write the gradient and y-intercept of line K.", "graph": {"lines": [{"m": -0.5, "c": 3, "color": "accent3", "label": "K", "lx": 4.3, "ly": 1.4}], "pts": [{"x": 0, "y": 3, "color": "accent3"}, {"x": 2, "y": 2, "color": "accent3"}]}, "steps": ["c = 3", "2 across, 1 down, so m = −½", "y = −½x + 3"]}},
   ],
   "cloze": {"text": "In y = mx + c, the number multiplying {x} is the {gradient}. The number on its own, {c}, is the {y-intercept}: where the line crosses the {y-axis}. So y = 5 − 2x has gradient {−2}, not 5.", "extra": ["x-axis", "5", "steepness"]},
   "mcqs": [
    {"q": "What is the gradient of y = 7 − 3x?", "opts": ["7", "3", "−3", "−7"], "ans": "C", "why": ["That's c, the number on its own", "The sign belongs to the x-term", "The coefficient of x, sign included ✓", "Mixes up the two numbers"], "notes": "A reads the first number; B drops the sign; D mixes the numbers up."},
    {"q": "Which graph shows y = −2x + 3?", "graphs": [{"lines": [{"m": 2, "c": 3}]}, {"lines": [{"m": -2, "c": 3}]}, {"lines": [{"m": -2, "c": -3}]}, {"lines": [{"m": 3, "c": -2}]}], "ans": "B", "why": ["Goes up: gradient 2", "Down 2 per 1 across, crosses at (0, 3) ✓", "Wrong intercept: crosses at (0, −3)", "Swapped m and c"], "notes": "A ignores the sign; C uses −3 for c; D swaps m and c."},
   ],
   "miscons": [
    {"who": "Leo", "task": "Write the gradient and y-intercept of y = 8 − 3x.", "lines": ["y = 8 − 3x", "m is the first number, so m = 8", "c is the last number, so c = −3", "the line crosses the y-axis at (0, −3)"], "wrong": 1, "why": "m is the coefficient of x, wherever the x-term sits. The first number here is c. Line 3 follows from this mistake.", "fix": ["the x-term is −3x, so m = −3", "the number on its own is 8, so c = 8", "crosses the y-axis at (0, 8)"], "notes": "Ask: which number is attached to x? Reordering to y = −3x + 8 first helps."},
   ],
   "activity": {"title": "Find m and c", "mins": 6,
     "tiers": {
      "green": [
       {"q": "y = 3x + 2. Write the gradient m and the y-intercept c.", "a": "m = 3, c = 2"},
       {"q": "y = −5x + 1. The sign belongs to the number. Write m and c.", "a": "m = −5, c = 1"},
       {"q": "y = 2x − 7. Write m, c, and the point where the line crosses the y-axis.", "a": "m = 2, c = −7, crosses at (0, −7)"},
      ],
      "yellow": [
       {"q": "Write the gradient and y-intercept of y = 4 − x.", "a": "m = −1, c = 4"},
       {"q": "Write the gradient and y-intercept of the line on the grid.", "qText": "The line on the grid goes through (0, −2), (2, −1) and (4, 0). Write its gradient and y-intercept.", "a": "c = −2; 2 across, 1 up, so m = ½"},
       {"q": "Write the equation of the line with gradient −2 and y-intercept 5.", "a": "y = −2x + 5"},
      ],
      "red": [
       {"q": "Kai says y = 3 + 2x and y = 2x + 3 are different lines because the numbers are in a different order. Is he right?", "a": "No: both have m = 2 and c = 3, so they are the same line"},
       {"q": "Line L has the same y-intercept as y = 5x − 4 and the same gradient as y = 7 − 2x. Write the equation of L.", "a": "y = −2x − 4"},
       {"q": "y = 2x − 1 crosses the y-axis at (0, −1). Use the gradient to write the next two points on the line to the right.", "a": "(1, 1) and (2, 3): each step is 1 across, 2 up"},
      ]},
     "graph": {"tier": "yellow", "lines": [{"m": 0.5, "c": -2, "label": "L", "lx": 3.8, "ly": 0.5}], "pts": [{"x": 0, "y": -2}, {"x": 2, "y": -1}, {"x": 4, "y": 0}]}},
   "hinge": {"q": "Line L is y = 5 − 2x. Which statement is true?", "opts": ["Gradient 5, y-intercept −2", "Gradient −2, crosses the y-axis at (0, 5)", "Gradient 2, crosses the y-axis at (0, 5)", "Gradient −2, crosses at (5, 0)"], "ans": "B", "fs": 22, "why": ["Read the numbers in order", "✓ m is the x coefficient, c is on its own", "Dropped the sign of the x-term", "Wrote the intercept the wrong way round"], "notes": "Reteach if more than a quarter miss it: rewrite as y = −2x + 5 and circle the x-term."},
  },
  {
   "short": "Draw from the equation", "title": "Draw a line from its equation", "los": "Objective 2", "sectionAnim": "draw",
   "concept": {"title": "Start at c, step with m",
     "points": ["y = 2x − 1: plot the y-intercept (0, −1).", "Gradient 2: go 1 across and 2 up. Plot the point. Repeat.", "Join the points with a ruler and extend the line to the edge of the grid."],
     "key": "Plot c on the y-axis, then step with m: 1 across, m up (down if m is negative). Join with a ruler.",
     "graph": {"lines": [{"m": 2, "c": -1, "label": "y = 2x − 1", "lx": 2.9, "ly": 2.3}], "pts": [{"x": 0, "y": -1, "color": "accent3"}, {"x": 1, "y": 1}, {"x": 2, "y": 3}], "tris": [{"x1": 0, "y1": -1, "x2": 1, "y2": 1, "runL": "1", "riseL": "2"}, {"x1": 1, "y1": 1, "x2": 2, "y2": 3, "runL": "1", "riseL": "2"}]},
     "notes": "Model the staircase on the board: always plot c first, then count squares. Ask: what would 'down' look like?"},
   "pairs": [
    {"change": "different gradient and a negative intercept.",
     "method": {"title": "Draw a line from y = mx + c", "steps": [["Plot the y-intercept (0, c).", "y = 2x + 1: plot (0, 1)"], ["Step with the gradient: 1 across, m up.", "(1, 3), then (2, 5)"], ["Step backwards too: 1 left, m down.", "(−1, −1)"], ["Join with a ruler across the whole grid.", "a straight line through all the points"]]},
     "ido": {"q": "Draw y = 2x + 1.", "graph": blank, "steps": ["plot (0, 1)", "1 across, 2 up: (1, 3), (2, 5)", "back: (−1, −1); join with a ruler"]},
     "wedo": {"q": "Draw y = 3x − 4.", "graph": blank, "steps": ["plot (0, −4)", "1 across, 3 up: (1, −1), (2, 2)", "join with a ruler"]}},
    {"change": "a steeper negative gradient.",
     "method": {"title": "Negative gradients go down", "steps": [["Plot the y-intercept.", "y = −x + 3: plot (0, 3)"], ["m = −1: 1 across, 1 down.", "(1, 2), (2, 1), (3, 0)"], ["Check: a negative gradient goes down from left to right.", "the line falls ✓"]]},
     "ido": {"q": "Draw y = −x + 3.", "graph": blank, "steps": ["plot (0, 3)", "1 across, 1 down: (1, 2), (2, 1)", "join with a ruler"]},
     "wedo": {"q": "Draw y = −2x + 4.", "graph": blank, "steps": ["plot (0, 4)", "1 across, 2 down: (1, 2), (2, 0)", "join with a ruler"]}},
    {"change": "a negative fractional gradient.",
     "method": {"title": "Fractional gradients", "steps": [["Plot the y-intercept.", "y = ½x − 2: plot (0, −2)"], ["Read the fraction as rise over run.", "½: 2 across, 1 up"], ["Step and plot, then join with a ruler.", "(2, −1), (4, 0)"]]},
     "ido": {"q": "Draw y = ½x − 2.", "graph": blank, "steps": ["plot (0, −2)", "2 across, 1 up: (2, −1), (4, 0)", "join with a ruler"]},
     "wedo": {"q": "Draw y = −⅔x + 3.", "graph": blank, "steps": ["plot (0, 3)", "3 across, 2 down: (3, 1)", "join with a ruler"]}},
   ],
   "cloze": {"text": "To draw y = mx + c, first plot the {y-intercept} at (0, c). Then use the {gradient}: go {1} across and m up. If m is {negative}, go down instead. Plot a few points and join them with a {ruler}, right across the grid.", "extra": ["x-intercept", "2", "positive"]},
   "mcqs": [
    {"q": "Where should you start when you draw y = 3x − 2?", "opts": ["(0, 3)", "(0, −2)", "(−2, 0)", "(3, 0)"], "ans": "B", "why": ["That uses m, not c", "The y-intercept (0, c) ✓", "Coordinates the wrong way round", "Uses m on the x-axis"], "notes": "A starts at m; C writes (c, 0); D mixes both."},
    {"q": "Which graph shows y = −x + 2?", "graphs": [{"lines": [{"m": -1, "c": 2}]}, {"lines": [{"m": 1, "c": 2}]}, {"lines": [{"m": -1, "c": -2}]}, {"lines": [{"m": -2, "c": 1}]}], "ans": "A", "why": ["Crosses at (0, 2), 1 down per 1 across ✓", "Goes up: ignored the sign", "Wrong intercept", "Swapped m and c"], "notes": "B ignores the sign; C uses −2 for c; D swaps m and c."},
   ],
   "miscons": [
    {"who": "Mia", "task": "Draw y = −2x + 1.", "gdesc": "Mia's line goes up through (0, 1), (1, 3) and (2, 5)", "graph": {"lines": [{"m": 2, "c": 1, "color": "accent3", "label": "Mia's line", "lx": 2.2, "ly": 3.2}], "pts": [{"x": 0, "y": 1, "color": "accent3"}, {"x": 1, "y": 3, "color": "accent3"}, {"x": 2, "y": 5, "color": "accent3"}]}, "lines": ["start at the y-intercept: (0, 1)", "gradient −2: go 1 across and 2 up", "plot (1, 3) and (2, 5)", "join with a ruler"], "wrong": 1, "why": "A negative gradient goes down. Lines 3 and 4 follow from this.", "fix": ["1 across, 2 down: plot (1, −1) and (2, −3)", "join with a ruler: the line falls"], "notes": "Ask: should y = −2x + 1 go up or down from left to right? Check one point by substitution: x = 1 gives y = −1."},
   ],
   "activity": {"title": "Draw from the equation", "mins": 6,
     "tiers": {
      "green": [
       {"q": "y = 2x + 1. Where does the line cross the y-axis?", "a": "(0, 1)"},
       {"q": "y = 3x − 2. Start at (0, −2). Go 1 across and 3 up. Which point do you reach?", "a": "(1, 1)"},
       {"q": "y = −x + 4. Start at (0, 4). Write the next two points, going 1 across each time.", "a": "(1, 3) and (2, 2)"},
      ],
      "yellow": [
       {"q": "Draw y = 3x − 1. Write three points you plotted.", "a": "e.g. (0, −1), (1, 2), (2, 5)"},
       {"q": "Draw y = −2x + 3. Write three points you plotted.", "a": "e.g. (0, 3), (1, 1), (2, −1)"},
       {"q": "Draw y = ½x − 2. Write three points you plotted.", "a": "e.g. (0, −2), (2, −1), (4, 0)"},
      ],
      "red": [
       {"q": "Sam was asked to draw y = −½x + 2 and drew the line on the grid. What mistake did Sam make?", "qText": "Sam was asked to draw y = −½x + 2. Sam's line goes through (0, 2) and (1, 0). What mistake did Sam make?", "a": "Sam used gradient −2: for −½ go 2 across and 1 down, to (2, 1)"},
       {"q": "Without drawing, does y = −3x + 7 pass through (2, 1)? Use the gradient or substitution.", "a": "Yes: −3 × 2 + 7 = 1"},
       {"q": "Lines y = x + 2 and y = −x + 2 are drawn on the same grid. Where do they meet, and why?", "a": "At (0, 2): they have the same y-intercept"},
      ]},
     "graph": {"tier": "red", "lines": [{"m": -2, "c": 2, "color": "accent3", "label": "Sam's line", "lx": 2.9, "ly": 1.2}], "pts": [{"x": 0, "y": 2, "color": "accent3"}, {"x": 1, "y": 0, "color": "accent3"}]}},
   "problem": {"title": "The missing corner", "context": "The sketch shows the line y = −½x + 4. It meets the y-axis at A and the x-axis at B. O is the origin. The sketch has no scale, so you can't measure from it.", "question": "(a) Work out the area of triangle OAB. (b) Another line y = mx + 4 makes a triangle with the axes that has double the area. Find a possible value of m.", "think": ["Which corner can you read straight from the equation?", "How far is it from A down to the x-axis? How could the gradient tell you how far across that takes you?", "If the height stays the same, what has to happen to the base to double the area?"], "graph": {"sketch": True, "xr": [-2, 10, 1], "yr": [-2, 6, 1], "xTitle": "x", "yTitle": "y", "lines": [{"m": -0.5, "c": 4, "width": 3}], "polys": [{"pts": [[0, 0], [0, 4], [8, 0]], "color": "accent3", "fill": 0.12, "width": 0.01}], "pts": [{"x": 0, "y": 4, "label": "A", "dx": 0.15}, {"x": 8, "y": 0, "label": "B"}, {"x": 0, "y": 0, "label": "O", "left": True, "color": "tx1"}]}, "answer": ["A = (0, 4): that's c, so the height of the triangle is 4.", "Gradient −½: down 1 for every 2 across. To come down 4 you go 8 across, so B = (8, 0).", "(a) Area = ½ × 8 × 4 = 16.", "(b) Double area = 32. The height is still 4, so the base must be 16: B moves to (16, 0).", "Down 4 over 16 across, so m = −¼. (m = ¼ also works: the line goes left to (−16, 0).)"]},
   "hinge": {"q": "Which two points are both on y = −2x + 3?", "opts": ["(0, 3) and (1, 1)", "(0, 3) and (1, 5)", "(3, 0) and (1, 1)", "(0, −2) and (1, 1)"], "ans": "A", "fs": 22, "why": ["✓ start at (0, 3), then 1 across, 2 down", "Went up instead of down", "Wrote the intercept as (3, 0)", "Started at m instead of c"], "notes": "Reteach if more than a quarter miss it: model the staircase again with a negative gradient."},
  },
 ],
 "tiered": {
  "bronze": [
   ["LO1", "Write m and c for y = 5x + 2, y = x − 6 and y = −4x + 1.", "5 and 2; 1 and −6; −4 and 1"],
   ["LO1", "Write m and c for lines 1, 2 and 3 on the practice graphs.", "Line 1: m = 2, c = 1. Line 2: m = −1, c = 3. Line 3: m = ½, c = −2"],
   ["LO1", "Write the equation of the line with gradient 3 and y-intercept −5.", "y = 3x − 5"],
   ["LO2", "Draw y = 2x − 1.", "Through (0, −1), (1, 1) and (2, 3)"],
   ["LO2", "Draw y = −x + 4.", "Through (0, 4), (1, 3) and (4, 0)"],
  ],
  "silver": [
   ["LO1", "Write m and c for y = 6 − 2x and y = −3 + ½x.", "−2 and 6; ½ and −3"],
   ["LO1", "Write the equations of lines 4, 5 and 6 on the practice graphs.", "Line 4: y = −2x − 1. Line 5: y = ⅓x + 2. Line 6: y = 3x − 3"],
   ["LO1", "Which is steeper: y = 4 − 5x or y = 3x + 10?", "y = 4 − 5x: 5 is bigger than 3 (the sign only gives the direction)"],
   ["LO2", "Draw y = ⅓x + 1.", "Through (0, 1), (3, 2) and (−3, 0)"],
   ["LO2", "Draw y = 3x + 2 and y = −3x + 2 on the same grid. What do you notice?", "Both cross at (0, 2); each is a reflection of the other in the y-axis"],
  ],
  "gold": [
   ["LO1", "A line has y-intercept 3 and passes through (2, 7). Find its equation.", "m = (7 − 3) ÷ 2 = 2, so y = 2x + 3"],
   ["LO1", "Jo says y = 2x is not in the form y = mx + c. Is she right?", "No: c = 0, so the line passes through the origin"],
   ["LO1", "Write the equation of a line steeper than y = 2x + 1 that crosses the y-axis at the same point.", "Any y = mx + 1 with m > 2 (or m < −2), e.g. y = 3x + 1"],
   ["LO2", "Draw y = −¾x + 2. Which grid point does it reach first to the right of the y-axis?", "(4, −1)"],
   ["LO2", "Without drawing, does y = 5x − 12 pass through (3, 3)?", "Yes: 5 × 3 − 12 = 3"],
   ["LO2", "The line y = 2x + c passes through (1, 5). Find c, then draw the line.", "c = 3, so y = 2x + 3"],
  ],
 },
 "exitAGraph": {"lines": []},
 "exitBGraph": {"lines": []},
 "exitA": [
  {"q": "Write the gradient and y-intercept of y = 7 − 3x.", "a": "Gradient −3, y-intercept 7"},
  {"q": "Draw y = −2x + 3 on the grid. Write the value of y when x = 0, x = 1 and x = 2.", "qText": "Draw y = −2x + 3. Write the value of y when x = 0, x = 1 and x = 2.", "a": "y = 3, 1 and −1: start at (0, 3), then 1 across, 2 down"},
 ],
 "exitB": [
  {"q": "Write the gradient and y-intercept of y = 4 − 5x.", "a": "Gradient −5, y-intercept 4"},
  {"q": "Draw y = ½x − 1 on the grid. Write the value of y when x = 0, x = 2 and x = 4.", "qText": "Draw y = ½x − 1. Write the value of y when x = 0, x = 2 and x = 4.", "a": "y = −1, 0 and 1: start at (0, −1), then 2 across, 1 up"},
 ],
 "plenary": {"q": "Three lines all have c = 1 but different gradients. What do they have in common on a graph?", "follow": "What would three lines with the same m but different c have in common?", "graph": {"lines": [{"m": 2, "c": 1}, {"m": -1, "c": 1, "color": "accent3"}, {"m": 0.5, "c": 1, "color": "accent2"}], "pts": [{"x": 0, "y": 1}]}, "notes": "Same c: they all cross the y-axis at (0, 1). Same m: they are parallel, linking back to L9."},
}
for k in d["keywords"]: k["tr"] = TR[k["word"]]
json.dump(d, open("/home/claude/web/l10.json", "w"), ensure_ascii=False)
print("ok", len(json.dumps(d)))
