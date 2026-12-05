# L12 content: Shared coordinates. Check points by substitution (any form); Venn diagrams of shared points. Writes l12.json.
import json
TR = {
 "Substitute": {"ar":"عوِّض","bn":"প্রতিস্থাপন করা","zh":"代入","fr":"Substituer (remplacer)","pl":"Podstawić","pt":"Substituir","ro":"A înlocui","es":"Sustituir","tr":"Yerine koymak","uk":"Підставити","ur":"قیمت رکھنا (متبادل)"},
 "Satisfy": {"ar":"يحقق (المعادلة)","bn":"সিদ্ধ করা","zh":"满足（方程）","fr":"Vérifier (l'équation)","pl":"Spełniać (równanie)","pt":"Satisfazer","ro":"A verifica (ecuația)","es":"Satisfacer","tr":"Sağlamak","uk":"Задовольняти (рівняння)","ur":"(مساوات کو) پورا کرنا"},
 "Intersection": {"ar":"نقطة التقاطع","bn":"ছেদবিন্দু","zh":"交点","fr":"Point d'intersection","pl":"Punkt przecięcia","pt":"Ponto de interseção","ro":"Punct de intersecție","es":"Punto de intersección","tr":"Kesişim noktası","uk":"Точка перетину","ur":"نقطۂ تقاطع"},
 "Venn diagram": {"ar":"مخطط فن","bn":"ভেন চিত্র","zh":"韦恩图","fr":"Diagramme de Venn","pl":"Diagram Venna","pt":"Diagrama de Venn","ro":"Diagramă Venn","es":"Diagrama de Venn","tr":"Venn şeması","uk":"Діаграма Венна","ur":"وین ڈایاگرام"},
 "x-intercept": {"ar":"المقطع السيني","bn":"x-অক্ষের ছেদবিন্দু","zh":"x轴截距","fr":"Point d'intersection avec l'axe des abscisses","pl":"Punkt przecięcia z osią x","pt":"Interseção com o eixo x","ro":"Intersecția cu axa Ox","es":"Intersección con el eje x","tr":"x-kesişim noktası","uk":"Точка перетину з віссю x","ur":"x محور کا قطع"},
}
V = lambda a, b, **k: {"venn": dict(a=a, b=b, **k)}
d = {
 "id": "L12", "unit": "Year 8 · Linear graphs",
 "title": "Shared coordinates",
 "objectives": [
  {"n": 1, "short": "Check points", "head": "Check whether a point is on a line", "text": "I can check whether a point is on a line by substituting, whatever form the equation is in.", "pos": "Be able to check if a point lies on a linear graph by substitution (with equations not written in y = mx + c form)", "cycle": "Part 1"},
  {"n": 2, "short": "Shared points", "head": "Find the points two lines share", "text": "I can sort points into a Venn diagram for two lines, find where a line crosses an axis, and explain why parallel lines share no points.", "pos": "Use substitution to find shared points: Venn diagrams, intercepts and parallel lines", "cycle": "Part 2"},
 ],
 "timing": [["0–5","Do Now"],["5–9","Key words and explore"],["9–23","Part 1: check points in any form of equation"],["23–39","Part 2: shared points and Venn diagrams (with problem solving)"],["39–54","Tiered practice"],["54–58","Exit ticket A and self-mark"],["58–60","Plenary"]],
 "pace": {"donow":[0,5],"obj":[5,6],"kw":[6,8],"explore":[8,9],"p1":[9,23],"p2":[23,39],"tier":[39,54],"exit":[54,58],"plen":[58,60]},
 "resources": "printed two-circle Venn diagrams, Exit ticket B slips.",
 "prereq": [
  {"title": "Read a coordinate", "remind": "(x, y): the first number is x, the second is y.", "eg": "(2, 5): x = 2 and y = 5"},
  {"title": "Substitute into an expression", "remind": "Replace each letter with its value. Multiply before you add.", "eg": "2x + 3y when x = 3 and y = 2:\n2 × 3 + 3 × 2 = 6 + 6 = 12"},
  {"title": "Solve a simple equation", "remind": "Do the same to both sides to get the letter on its own.", "eg": "3x − 6 = 0:\n3x = 6, so x = 2"},
 ],
 "explore": {"title": "the shared points finder", "intro": "Click any grid point. The finder substitutes it into both equations and drops it into the Venn diagram. Change line B to see what happens. Work through the challenges.", "prompts": ["Click (3, 4). Which equation does it make true? Where does it go in the Venn diagram?", "Click three points on line B only. Where do they all go?", "Switch B to y = 2x + 3. Why can nothing go in the middle?", "Switch B to the x-axis. Which point goes in the middle now?"]},
 "keywords": [
  {"word": "Substitute", "meaning": "Replace each letter with its value, then work it out.", "eg": "(3, 4) in x + y: 3 + 4 = 7", "match": "Replace each letter with its value."},
  {"word": "Satisfy", "meaning": "A point satisfies an equation when its coordinates make it true. Then it's on the line.", "eg": "(3, 4) satisfies x + y = 7", "match": "Make an equation true, so the point is on the line."},
  {"word": "Intersection", "meaning": "The point where two lines cross: the one point they share.", "eg": "y = 2x − 2 and x + y = 7 meet at (3, 4)", "match": "The point where two lines cross."},
  {"word": "Venn diagram", "meaning": "Overlapping circles for sorting. The overlap holds points on both lines.", "eg": "for parallel lines, the overlap is empty", "match": "Overlapping circles for sorting; the overlap holds points in both."},
  {"word": "x-intercept", "meaning": "Where a line crosses the x-axis. There, y = 0.", "eg": "y = 2x − 6 crosses at (3, 0)", "match": "Where a line crosses the x-axis, so y = 0."},
 ],
 "doNow": [
  {"tag": "YESTERDAY · L11 Horizontal and vertical lines", "q": "Write the equation of the horizontal line through (2, −5).", "a": "y = −5"},
  {"tag": "LAST WEEK · L8 Equation of a line (1)", "q": "Is (3, 7) on the line y = 3x − 2?", "a": "Yes: 3 × 3 − 2 = 7"},
  {"tag": "LAST MONTH · Inequalities L4", "q": "Solve 3x + 2 < 14.", "a": "x < 4"},
  {"tag": "LAST YEAR · Y7 Negatives L12", "q": "Work out −3 × (4 + −6).", "a": "−3 × −2 = 6"},
 ],
 "cycles": [
  {
   "short": "Check points", "title": "Check whether a point is on a line", "los": "Objective 1", "sectionAnim": "check",
   "concept": {"title": "Does it make the equation true?",
     "points": ["A point is on a line exactly when its coordinates make the equation true.", "(1, 2) and x + y = 3: substitute x = 1 and y = 2. 1 + 2 = 3. True, so (1, 2) is on the line.", "(2, 3): 2 + 3 = 5, not 3. False, so (2, 3) is not on the line, even though it looks close. This works for any form of equation."],
     "key": "Substitute both coordinates, x first, then y. Both sides equal: on the line. Not equal: not on it.",
     "graph": {"lines": [{"m": -1, "c": 3, "label": "x + y = 3", "lx": 3.1, "ly": 0.9}], "pts": [{"x": 1, "y": 2, "color": "accent2", "label": "(1, 2) ✓", "left": True}, {"x": 2, "y": 3, "label": "(2, 3) ✗"}]},
     "notes": "Ask: how could we check (3, 4) without the graph? Then show a point that looks close but isn't on the line."},
   "pairs": [
    {"change": "a negative x, and a point that is not on the line.",
     "method": {"title": "Check if a point is on y = mx + c", "steps": [["Write down x and y from the coordinate.", "(2, 5): x = 2, y = 5"], ["Substitute x into the right-hand side.", "3 × 2 − 1"], ["Work it out.", "6 − 1 = 5"], ["Same as y? On the line. Different? Not on it.", "5 = 5, so on the line"]]},
     "ido": {"q": "Is (2, 5) on the line y = 3x − 1?", "steps": ["x = 2, y = 5", "3 × 2 − 1 = 5", "5 = 5, so yes: on the line"]},
     "wedo": {"q": "Is (−3, 8) on the line y = −2x + 1?", "steps": ["x = −3, y = 8", "−2 × (−3) + 1 = 7", "7 is not 8, so no"]}},
    {"change": "a negative coordinate and a different total.",
     "method": {"title": "Check a point on x + y = k", "steps": [["Write down x and y.", "(3, 4): x = 3, y = 4"], ["Substitute both into the left-hand side.", "3 + 4"], ["Work it out.", "= 7"], ["Compare with the right-hand side.", "7 = 7, so on the line"]]},
     "ido": {"q": "Is (3, 4) on the line x + y = 7?", "steps": ["x = 3, y = 4", "3 + 4 = 7", "7 = 7, so on the line"]},
     "wedo": {"q": "Is (−2, 9) on the line x + y = 6?", "steps": ["x = −2, y = 9", "−2 + 9 = 7", "7 is not 6, so not on the line"]}},
    {"change": "different coefficients and a negative y.",
     "method": {"title": "Check a point in any other form", "steps": [["Write down x and y.", "(3, 2): x = 3, y = 2"], ["Substitute: each number multiplies its letter.", "2 × 3 + 3 × 2"], ["Multiply first, then add.", "6 + 6 = 12"], ["Compare with the right-hand side.", "12 = 12, so on the line"]]},
     "ido": {"q": "Is (3, 2) on the line 2x + 3y = 12?", "steps": ["x = 3, y = 2", "2 × 3 + 3 × 2 = 6 + 6 = 12", "12 = 12, so on the line"]},
     "wedo": {"q": "Is (4, −1) on the line 3x + 5y = 7?", "steps": ["x = 4, y = −1", "3 × 4 + 5 × (−1) = 12 − 5 = 7", "7 = 7, so on the line"]}},
   ],
   "cloze": {"text": "To check if a point is on a line, {substitute} its coordinates into the equation. If both sides are {equal}, the point {satisfies} the equation, so it is on the line. In (2, 5), x = {2} and y = {5}.", "extra": ["different", "multiply", "7"]},
   "mcqs": [
    {"q": "Which point lies on 2x + 3y = 12?", "opts": ["(3, 3)", "(6, 0)", "(0, 6)", "(2, 3)"], "ans": "B", "why": ["6 + 9 = 15", "12 + 0 = 12 ✓", "0 + 18 = 18: coordinates read the wrong way round", "4 + 9 = 13"], "notes": "C usually means x and y were swapped."},
    {"q": "Which point is NOT on y = 4 − x?", "opts": ["(1, 3)", "(−2, 6)", "(6, −2)", "(3, −1)"], "ans": "D", "why": ["4 − 1 = 3: on it", "4 − (−2) = 6: on it", "4 − 6 = −2: on it", "4 − 3 = 1, not −1 ✓"], "notes": "B or C chosen means trouble with negatives: rehearse 4 − (−2)."},
   ],
   "miscons": [
    {"who": "Isla", "task": "Is (2, 5) on the line x + 2y = 9?", "lines": ["(2, 5), so x = 5 and y = 2", "x + 2y = 5 + 2 × 2", "= 5 + 4 = 9", "9 = 9", "answer: yes, it's on the line"], "wrong": 0, "why": "The coordinates are swapped: in (2, 5), x = 2 and y = 5. The swap happened to give 9, which hid the mistake.", "fix": ["x = 2, y = 5", "2 + 2 × 5 = 12", "12 is not 9, so no: it's not on the line"], "notes": "Ask: which number in a coordinate is x? Then check: does a wrong method ever give a right-looking answer?"},
   ],
   "activity": {"title": "Check and generate points", "mins": 6,
     "tiers": {
      "green": [
       {"q": "Is (2, 3) on y = x + 1? Put x = 2 into x + 1: do you get 3?", "a": "2 + 1 = 3, so yes"},
       {"q": "Is (4, 1) on x + y = 5? Add the coordinates: do you get 5?", "a": "4 + 1 = 5, so yes"},
       {"q": "Is (1, 5) on y = 2x + 1?", "a": "2 × 1 + 1 = 3, not 5, so no"},
      ],
      "yellow": [
       {"q": "Is (−1, 4) on 2x + y = 3?", "a": "−2 + 4 = 2, not 3, so no"},
       {"q": "Is (2, 6) on 3x − y = 0?", "a": "6 − 6 = 0, so yes"},
       {"q": "On 2x + 5y = 10, find y when x = 0, and x when y = 0.", "a": "y = 2 and x = 5: (0, 2) and (5, 0)"},
      ],
      "red": [
       {"q": "The graph shows 2x + y = 6. Are A and B on it? Check by substituting.", "qText": "The line 2x + y = 6 is drawn. A is (1, 4) and B is (2, 3). Are A and B on it? Check by substituting.", "a": "A: 2 + 4 = 6, on the line. B: 4 + 3 = 7, not on it"},
       {"q": "The point (k, 3) is on 4x − y = 9. Find k.", "a": "4k − 3 = 9, so k = 3"},
       {"q": "Find a point with whole-number coordinates that is on both y = x + 1 and x + y = 5.", "a": "(2, 3): 2 + 1 = 3 and 2 + 3 = 5"},
      ]},
     "graph": {"tier": "red", "xr": [-1, 5, 1], "yr": [-1, 7, 1], "lines": [{"m": -2, "c": 6, "label": "2x + y = 6", "lx": 2.4, "ly": 2.2}], "pts": [{"x": 1, "y": 4, "label": "A"}, {"x": 2, "y": 3, "color": "accent3", "label": "B"}]}},
   "hinge": {"q": "Which point lies on 4x + 3y = 3?", "opts": ["(0, 1)", "(1, 0)", "(3, 0)", "(0, 3)"], "ans": "A", "fs": 26, "why": ["✓ 0 + 3 = 3", "4 + 0 = 4", "12 + 0 = 12: matched the 3 instead of substituting", "0 + 9 = 9"], "notes": "C and D suggest the student matched the 3 in the equation instead of substituting. Reteach with Isla's working."},
  },
  {
   "short": "Shared points", "title": "Find the points two lines share", "los": "Objective 2", "sectionAnim": "venn",
   "concept": {"title": "Points on both lines",
     "points": ["Left circle: points on y = 2x − 2. Right circle: points on x + y = 7.", "The middle holds points on both lines: where they cross. Two different straight lines can share at most one point.", "Parallel lines never meet, so their middle is empty. The x-axis is the line y = 0, so where a line crosses it is a shared point too."],
     "key": "Test the point in both equations. Both true: the middle. One true: that circle only. Neither: outside.",
     "graph": V("y = 2x − 2", "x + y = 7", left=["(0, −2)", "(1, 0)"], right=["(7, 0)", "(5, 2)"], mid=["(3, 4)"], out=["(1, 1)"]),
     "notes": "Ask: why is only one point in the middle? Could two different straight lines share two points?"},
   "pairs": [
    {"change": "different lines, including a point that goes outside.",
     "method": {"title": "Sort a point into a Venn diagram", "steps": [["Test the point in the first equation.", "(3, 4) in y = 2x − 2: 2 × 3 − 2 = 4, true"], ["Test the point in the second equation.", "(3, 4) in x + y = 7: 3 + 4 = 7, true"], ["Both true: middle. One true: that circle only. Neither: outside.", "(3, 4) goes in the middle"]]},
     "ido": {"q": "Place (3, 4), (0, −2) and (7, 0) in the Venn diagram for y = 2x − 2 and x + y = 7.", "graph": V("y = 2x − 2", "x + y = 7"), "steps": ["(3, 4): true in both, so the middle", "(0, −2): only y = 2x − 2", "(7, 0): only x + y = 7"]},
     "wedo": {"q": "Place (2, 4), (1, 1) and (4, 4) in the Venn diagram for y = 3x − 2 and x + y = 6.", "graph": V("y = 3x − 2", "x + y = 6"), "steps": ["(2, 4): both, so the middle", "(1, 1): only y = 3x − 2", "(4, 4): neither, so outside"]}},
    {"change": "one equation not in y = mx + c form.",
     "method": {"title": "Spot an empty middle: parallel lines", "steps": [["Write both equations as y = mx + c.", "y = 2x + 1 and y = 2x − 3"], ["Compare the gradients.", "both 2"], ["Same gradient, different c: parallel. They never meet.", "the middle is empty"]]},
     "ido": {"q": "Can any point go in the middle of the Venn diagram for y = 2x + 1 and y = 2x − 3?", "steps": ["gradients 2 and 2", "same gradient, different c: parallel", "no: the middle is empty"]},
     "wedo": {"q": "Can any point go in the middle of the Venn diagram for y = 4x − 1 and 2y = 8x + 6?", "steps": ["2y = 8x + 6 is y = 4x + 3", "gradients 4 and 4: parallel", "no: the middle is empty"]}},
    {"change": "a negative gradient and a different crossing point.",
     "method": {"title": "Find where a line crosses an axis", "steps": [["On the x-axis y = 0. On the y-axis x = 0.", "x-axis, so y = 0"], ["Substitute into the equation.", "0 = 3x − 6"], ["Solve.", "3x = 6, so x = 2"], ["Write the coordinate: it's the shared point.", "(2, 0)"]]},
     "ido": {"q": "What goes in the middle of the Venn diagram for y = 3x − 6 and the x-axis?", "graph": V("y = 3x − 6", "x-axis (y = 0)"), "steps": ["on the x-axis, y = 0", "0 = 3x − 6, so x = 2", "middle: (2, 0)"]},
     "wedo": {"q": "What goes in the middle of the Venn diagram for y = −4x + 12 and the x-axis?", "graph": V("y = −4x + 12", "x-axis (y = 0)"), "steps": ["y = 0", "0 = −4x + 12, so x = 3", "middle: (3, 0)"]}},
   ],
   "cloze": {"text": "The middle of a Venn diagram for two lines holds the points on {both} lines: where they {cross}. Lines with the same {gradient} are {parallel}, so the middle is empty. The x-axis is the line y = {0}, so substitute y = 0 to find where a line crosses it.", "extra": ["perpendicular", "y-intercept", "1"]},
   "mcqs": [
    {"q": "A Venn diagram for two straight lines has an empty middle. What must be true?", "opts": ["Same y-intercept", "Same gradient", "They're perpendicular", "One is horizontal"], "ans": "B", "why": ["They'd meet on the y-axis", "Parallel lines never meet ✓", "Perpendicular lines cross", "A horizontal line crosses any sloping line"], "notes": "A, C and D all describe lines that do meet."},
    {"q": "Which point goes in the middle for y = 2x − 4 and the y-axis?", "opts": ["(2, 0)", "(0, −4)", "(−4, 0)", "(0, 2)"], "ans": "B", "why": ["That's where it crosses the x-axis", "On the y-axis x = 0, so y = −4 ✓", "Coordinates swapped", "Used the gradient"], "notes": "A is the x-intercept; C swaps the coordinates; D uses the gradient."},
   ],
   "miscons": [
    {"who": "Sam", "task": "Where does x + 2y = 8 cross the x-axis?", "lines": ["on the x-axis, x = 0", "0 + 2y = 8", "2y = 8, so y = 4", "answer: (0, 4)"], "wrong": 0, "why": "On the x-axis it's y that is 0. (0, 4) is where the line crosses the y-axis. Lines 2 to 4 follow from this mistake.", "fix": ["on the x-axis, y = 0", "x + 2 × 0 = 8, so x = 8", "answer: (8, 0)"], "notes": "Ask: what are the coordinates of any point on the x-axis? (5, 0), (−2, 0)… so y = 0."},
   ],
   "activity": {"title": "Sort and share", "mins": 6,
     "tiers": {
      "green": [
       {"q": "Is (3, 6) on y = x + 3? Is it on x + y = 9? So where does it go in the Venn diagram?", "qText": "Is (3, 6) on y = x + 3? Is it on x + y = 9? So where does it go in their Venn diagram?", "a": "On both: the middle"},
       {"q": "Place (0, 3) in the Venn diagram for y = x + 3 and x + y = 9. Test it in both equations first.", "a": "Left only: 0 + 3 = 3, but 0 + 3 is not 9"},
       {"q": "y = 2x + 1 and y = 2x + 5 both have gradient 2. Can any point go in the middle of their Venn diagram?", "a": "No: same gradient, so they're parallel and never meet"},
      ],
      "yellow": [
       {"q": "Sort (2, 3), (0, 7) and (1, 1) into the Venn diagram for y = 2x − 1 and 2x + y = 7.", "a": "(2, 3): middle. (0, 7): 2x + y = 7 only. (1, 1): y = 2x − 1 only"},
       {"q": "Will y = 4x + 1 and 2y = 8x − 4 share any point? Why?", "a": "No: 2y = 8x − 4 is y = 4x − 2, so both have gradient 4: parallel"},
       {"q": "Where does 2x + 3y = 12 cross the y-axis? Where does it cross the x-axis?", "a": "y-axis: x = 0, 3y = 12, so (0, 4). x-axis: y = 0, 2x = 12, so (6, 0)"},
      ],
      "red": [
       {"q": "Find the point that y = 2x and x + y = 6 share.", "a": "x + 2x = 6, so x = 2: (2, 4)"},
       {"q": "Write a line that shares only (0, 3) with y = x + 3, and a line that shares no points with it.", "a": "For example y = −2x + 3; y = x − 1"},
       {"q": "The Venn diagram for two straight lines has two points in its middle. What can you say about the lines?", "a": "They are the same line: two points fix a line, so every point is shared"},
      ]},
     "graph": {"tier": "green", **V("y = x + 3", "x + y = 9")}},
   "problem": {"title": "Two taxi firms", "context": "Speedy Cabs charge C = 2d + 3. City Cars charge C − d = 6. C is the cost in £ and d is the distance in miles. A fare is a point (d, C). Four fares: (3, 9), (4, 11), (5, 11), (2, 9).", "question": "(a) Is there a journey that costs exactly the same with both firms? Find its length. (b) Which firm should a 6-mile journey use?", "think": ["Sort the four fares into the Venn diagram. What would a fare in the middle mean?", "A fare in the middle is on both lines. How could you find it without guessing?", "For (b), work out C for d = 6 with each firm. City Cars' equation isn't in y = mx + c form: rearrange it, or substitute and solve."], "graph": V("Speedy Cabs", "City Cars"),
     "answer": ["Speedy only: (4, 11), since 2 × 4 + 3 = 11. City only: (5, 11), since 11 − 5 = 6. Both: (3, 9), since 2 × 3 + 3 = 9 and 9 − 3 = 6. Neither: (2, 9).", "(a) Yes: 3 miles costs £9 with either firm. The middle of the Venn diagram is where the lines cross.", "Without the fares: 2d + 3 = d + 6, so d = 3.", "(b) 6 miles: Speedy costs 2 × 6 + 3 = £15. City Cars: C = 6 + 6 = £12. Use City Cars."]},
   "hinge": {"q": "Where does 3x + y = 6 cross the x-axis?", "opts": ["(0, 6)", "(2, 0)", "(6, 0)", "(0, 2)"], "ans": "B", "fs": 26, "why": ["That's where it crosses the y-axis", "✓ y = 0: 3x = 6, so x = 2", "Forgot to divide by 3", "Coordinates swapped"], "notes": "A is the y-intercept; C forgets to divide by 3; D swaps the coordinates."},
  },
 ],
 "tiered": {
  "bronze": [
   ["LO1", "Which of these points lie on y = 3x − 2? (1, 1), (2, 4), (0, −2), (3, 6), (−1, −5)", "On: (1, 1), (2, 4), (0, −2), (−1, −5). Not on: (3, 6), which gives 7"],
   ["LO1", "Write four coordinates on y = x + 3 and four on x + y = 9.", "For example (0, 3), (1, 4), (2, 5), (−1, 2); and (0, 9), (3, 6), (9, 0), (4, 5)"],
   ["LO2", "Venn 1: sort (3, 6), (0, 3), (2, 5), (9, 0), (4, 5), (1, 1). Which point goes in the middle?", "Middle: (3, 6). y = x + 3 only: (0, 3), (2, 5). x + y = 9 only: (9, 0), (4, 5). Outside: (1, 1)"],
   ["LO2", "Venn 2: sort (0, 1), (1, 5), (0, −2), (1, 2). Can anything go in the middle? Why?", "y = 4x + 1: (0, 1), (1, 5). y = 4x − 2: (0, −2), (1, 2). Middle empty: same gradient, so parallel"],
   ["LO2", "Line Q is y = 2x − 4. Where does it cross the y-axis? Where does it cross the x-axis?", "y-axis at (0, −4); x-axis at (2, 0)"],
  ],
  "silver": [
   ["LO1", "Line P is 3x + 2y = 12. Which of these lie on it? (0, 6), (4, 0), (2, 3), (1, 4), (−2, 9)", "On: (0, 6), (4, 0), (2, 3), (−2, 9). Not on: (1, 4), which gives 11"],
   ["LO2", "Venn 3: sort (2, 3), (0, −1), (3, 5), (0, 7), (1, 5), (4, −1), (3, 2).", "Middle: (2, 3). y = 2x − 1 only: (0, −1), (3, 5). 2x + y = 7 only: (0, 7), (1, 5), (4, −1). Outside: (3, 2)"],
   ["LO2", "Write two equations whose Venn middle is empty. Then two whose middle holds exactly (0, 3).", "Empty: same gradient, different c, e.g. y = 3x + 1 and y = 3x − 2. Middle (0, 3): different gradients, both c = 3, e.g. y = 2x + 3 and y = −x + 3"],
   ["LO2", "Find both intercepts of lines P, Q and R.", "P: (4, 0), (0, 6). Q: (2, 0), (0, −4). R: (4, 0), (0, −4)"],
   ["LO1", "Which of these lie on 4x + 3y = 3? (−3, 5), (1.5, −1), (0, 1), (3, −2)", "On: (−3, 5), (1.5, −1), (0, 1). Not on: (3, −2), which gives 6"],
  ],
  "gold": [
   ["LO2", "A three-circle Venn diagram: A is y = x + 2, B is y = −x + 4, C is y = 3. Sort (1, 3), (0, 2), (0, 4), (5, 3), (2, 4), (3, 1), (4, 4). Which regions must stay empty, and why?", "All three: (1, 3). A only: (0, 2), (2, 4). B only: (0, 4), (3, 1). C only: (5, 3). None: (4, 4). Each pair of lines meets only at (1, 3), which is on all three, so the 'exactly two' regions are empty"],
   ["LO2", "Rearrange 2x + 3y = 12 into y = mx + c. Is it parallel to 4x + 6y = 5? What would their Venn diagram look like?", "y = −⅔x + 4. 4x + 6y = 5 is y = −⅔x + ⅚: same gradient, different intercept, so parallel and the middle is empty"],
   ["LO1", "The point (k, 2k) lies on 3x + y = 15. Find k.", "3k + 2k = 15, so k = 3: the point is (3, 6)"],
   ["LO1", "The line y = mx + 5 passes through (2, −1). Find m.", "−1 = 2m + 5, so m = −3"],
   ["LO2", "Why can two different straight lines share at most one point?", "Two points fix a straight line. If two lines shared two points, they'd be the same line"],
   ["LO2", "Without drawing, find the point that y = 2x + 1 and x + y = 7 share.", "x + 2x + 1 = 7, so x = 2 and y = 5: (2, 5)"],
  ],
 },
 "exitAGraph": None,
 "exitBGraph": None,
 "exitA": [
  {"q": "Is (−2, 7) on the line y = 3 − 2x? Is (4, 1) on the line 2x + 5y = 11? Show your checks.", "a": "Yes: 3 − 2 × (−2) = 7. No: 8 + 5 = 13, not 11"},
  {"q": "A Venn diagram has circles for y = 3x + 2 and y = 3x − 1. Why is its middle empty? Where does y = 2x − 6 cross the x-axis?", "a": "Same gradient (3), so the lines are parallel and share no points. y = 0: 2x = 6, so (3, 0)"},
 ],
 "exitB": [
  {"q": "Is (−3, 9) on the line y = 3 − 2x? Is (2, 3) on the line 3x + 4y = 15? Show your checks.", "a": "Yes: 3 − 2 × (−3) = 9. No: 6 + 12 = 18, not 15"},
  {"q": "A Venn diagram has circles for y = −2x + 5 and y = −2x − 1. Why is its middle empty? Where does y = 3x − 12 cross the x-axis?", "a": "Same gradient (−2), so the lines are parallel and share no points. y = 0: 3x = 12, so (4, 0)"},
 ],
 "plenary": {"q": "The Venn diagram for two lines has two points in its middle. What can you say about the lines?", "follow": "Link back to L8: one line, one equation. Can you find two equations that look different but are the same line?", "graph": V("y = 2x + 1", "2y = 4x + 2", mid=["(0, 1)", "(1, 3)"]), "notes": "They are the same line written two ways, so every point belongs in the middle. 2y = 4x + 2 divides by 2 to give y = 2x + 1."},
}
for k in d["keywords"]: k["tr"] = TR[k["word"]]
d = {k: v for k, v in d.items() if v is not None}
json.dump(d, open("/home/claude/web/l12.json", "w"), ensure_ascii=False)
print("ok", len(json.dumps(d)))
