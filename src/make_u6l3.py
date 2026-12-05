# Builds u6-l3.json: Year 8 Unit 6 Lesson 3, Sharing in a ratio
import json, re, math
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
def tri(A, B, labels):  # a triangle with base angles A (left) and B (right), drawn to scale; labels pulled in towards the middle
    ta, tb = math.tan(math.radians(A)), math.tan(math.radians(B)); x = 10 * tb / (ta + tb); y = x * ta; P = [[0, 0], [10, 0], [round(x, 2), round(y, 2)]]; cx, cy = (10 + x) / 3, y / 3
    at = lambda i, f: [round(P[i][0] + (cx - P[i][0]) * f, 2), round(P[i][1] + (cy - P[i][1]) * f, 2)]
    return {"sketch": True, "noAxes": True, "xr": [-0.4, 10.4, 1], "yr": [round(y / 2 - 5.4, 2), round(y / 2 + 5.4, 2), 1], "axisAtMin": True, "polys": [{"pts": P, "color": "accent3", "fill": 0.12}],
        "txt": [{"x": at(i, 0.45 if i == 2 else 0.42)[0], "y": at(i, 0.45 if i == 2 else 0.42)[1], "t": t, "color": "accent1", "size": 1.05} for i, t in enumerate(labels)]}
def rect(L, W, ll, wl):
    return {"sketch": True, "noAxes": True, "xr": [-0.6, L + 3.4, 1], "yr": [W / 2 - (L + 4) / 2, W / 2 + (L + 4) / 2, 1], "axisAtMin": True, "polys": [{"pts": [[0, 0], [L, 0], [L, W], [0, W]], "color": "accent3", "fill": 0.12}],
            "txt": [{"x": L / 2, "y": -0.7, "t": ll, "color": "accent1"}, {"x": L + 0.1, "y": W / 2, "t": wl, "color": "accent1", "anchor": "start"}]}

L = {
 "id": "U6-L3", "unit": "Year 8 · Ratio review", "title": "Sharing in a ratio",
 "objectives": [
  {"n": "1", "short": "Share in a ratio", "head": "Share an amount in a ratio",
   "text": "I can use a bar model to share an amount in a ratio, and to find the amounts when I know one share or the difference between the shares.",
   "pos": "Be able to share quantities into unequal parts; be able to use part-part bar models to represent sharing in a ratio", "cycle": "Part 1"},
  {"n": "2", "short": "Ratio in shapes", "head": "Use ratio in shapes",
   "text": "I can share angles and lengths in a ratio, using angle facts and the perimeter of a rectangle.",
   "pos": "Be able to use geometrical reasoning to apply ratio in new contexts", "cycle": "Part 2"}],
 "timing": [["0–5", "Do Now"], ["5–9", "Key words and explore"], ["9–24", "Part 1: share an amount in a ratio"], ["24–39", "Part 2: ratio in shapes (with problem solving)"], ["39–54", "Tiered practice"], ["54–58", "Exit ticket A and self-mark"], ["58–60", "Plenary"]],
 "pace": {"donow": [0, 5], "obj": [5, 6], "kw": [6, 8], "explore": [8, 9], "p1": [9, 24], "p2": [24, 39], "tier": [39, 54], "exit": [54, 58], "plen": [58, 60]},
 "resources": "Exit ticket B slips. Optional: protractors for checking angles.",
 "prereq": [
  {"title": "Angle facts", "remind": "Angles in a triangle and on a straight line add to 180°. Angles around a point add to 360°.", "eg": "a triangle with 50° and 60° has a third angle of 70°"},
  {"title": "Perimeter of a rectangle", "remind": "Add all four sides: two lengths and two widths.", "eg": "8 cm by 3 cm: 8 + 3 + 8 + 3 = 22 cm"},
  {"title": "Parts in the whole", "remind": "Add the numbers in the ratio.", "eg": "2 : 5 has 7 parts"}],
 "explore": {"title": "the sharing machine",
  "intro": "Choose the ratio and the size of one part. Then choose what you're told: the total, one share or the difference.",
  "prompts": ["Make 2 : 5 with £5 in each part. What is the total? What are the shares?",
              "Switch to 'You know the difference'. Which boxes make the difference? How many are there?",
              "Keep the total at £60. Find three different ratios that share it into whole pounds.",
              "When is the difference zero? Why?"]},
 "keywords": [
  {"word": "Share in a ratio", "meaning": "Split an amount into unequal parts so that the shares compare like the ratio.", "eg": "£35 shared in the ratio 2 : 5 is £10 and £25", "match": "Split an amount so the shares follow the ratio.",
   "tr": {"ar": "التقسيم بنسبة", "bn": "অনুপাতে ভাগ করা", "zh": "按比分配", "fr": "Partager selon un rapport", "pl": "Podział w danym stosunku", "pt": "Dividir numa razão", "ro": "Împărțire într-un raport", "es": "Repartir en una razón", "tr": "Oranla paylaştırma", "uk": "Поділ у відношенні", "ur": "نسبت میں تقسیم"}},
  {"word": "Total", "meaning": "The whole amount being shared: all the shares added together.", "eg": "£10 + £25 = £35", "match": "All the shares added together.",
   "tr": {"ar": "المجموع", "bn": "মোট", "zh": "总数", "fr": "Total", "pl": "Suma", "pt": "Total", "ro": "Total", "es": "Total", "tr": "Toplam", "uk": "Загальна сума", "ur": "کل"}},
  {"word": "Difference", "meaning": "How much more one share is than the other: the bigger share take away the smaller.", "eg": "£25 − £10 = £15, which is 3 parts", "match": "The bigger share take away the smaller share.",
   "tr": {"ar": "الفرق", "bn": "পার্থক্য", "zh": "差", "fr": "Différence", "pl": "Różnica", "pt": "Diferença", "ro": "Diferență", "es": "Diferencia", "tr": "Fark", "uk": "Різниця", "ur": "فرق"}},
  {"word": "Angles in a triangle", "meaning": "The three angles inside a triangle always add up to 180°.", "eg": "40° + 60° + 80° = 180°", "match": "Three angles that always add to 180°.",
   "tr": {"ar": "زوايا المثلث", "bn": "ত্রিভুজের কোণ", "zh": "三角形的内角", "fr": "Angles d'un triangle", "pl": "Kąty trójkąta", "pt": "Ângulos de um triângulo", "ro": "Unghiurile unui triunghi", "es": "Ángulos de un triángulo", "tr": "Üçgenin açıları", "uk": "Кути трикутника", "ur": "مثلث کے زاویے"}},
  {"word": "Perimeter", "meaning": "The total distance around the edge of a shape.", "eg": "a 6 cm by 4 cm rectangle has perimeter 20 cm", "match": "The distance all the way around a shape.",
   "tr": {"ar": "المحيط", "bn": "পরিসীমা", "zh": "周长", "fr": "Périmètre", "pl": "Obwód", "pt": "Perímetro", "ro": "Perimetru", "es": "Perímetro", "tr": "Çevre", "uk": "Периметр", "ur": "احاطہ"}}],
 "doNow": [
  {"tag": "YESTERDAY · U6 L2 Equivalence", "q": "Write 45 : 75 in its simplest form.", "a": "HCF 15: 3 : 5"},
  {"tag": "LAST WEEK · U5 L7 Estimating to check calculations", "q": "Sam works out 4.9 × 61 = 29.89. Round each number to 1 significant figure to estimate the answer. Is Sam right?", "a": "5 × 60 = 300, so 29.89 is far too small: Sam is wrong"},
  {"tag": "LAST MONTH · U4 L7 Gradient", "q": "A line goes through (0, 1) and (3, 7). What is its gradient?", "a": "rise 6, run 3: gradient 2"},
  {"tag": "LAST YEAR · Y7 U6 L11 Counting strategies", "q": "A pattern has 4 squares, then 7 squares, then 10 squares. How many squares are in the 10th pattern?", "a": "3n + 1, so 3 × 10 + 1 = 31"}],
 "work": {"dn0": True, "dn3": True},
 "cycles": [
  {"short": "Share in a ratio", "title": "Share an amount in a ratio", "los": "Objective 1", "sectionAnim": "share",
   "concept": {"title": "Every box is worth the same",
    "points": ["Draw a bar model: one box for each part of the ratio. Every box is worth the same amount.",
               "If you know the total, it fills all the boxes. If you know one share, it fills that share's boxes. If you know the difference, it fills the extra boxes.",
               "Find one box, then multiply. Check: the shares add up to the total."],
    "key": "Work out what one part is worth, then multiply by the number of parts you need.",
    "graph": bar([2, 5], ["Ali", "Ben"], txt=["£5", "£5"], brace="£35"),
    "notes": "Ask: in each question, which boxes do you know? Point at them on the bar model before any calculating."},
   "pairs": [
    {"change": "a different ratio, the bigger part first, and sweets instead of money.",
     "method": {"title": "Share a total in a ratio", "steps": [["Add the parts to find how many boxes.", "2 + 5 = 7"], ["Divide the total by the number of boxes.", "£35 ÷ 7 = £5"], ["Multiply for each share, then check they add up.", "£10 and £25; £10 + £25 = £35"]]},
     "ido": {"q": "Share £35 between Ali and Ben in the ratio 2 : 5.", "steps": ["2 + 5 = 7 parts", "£35 ÷ 7 = £5 for each part", "Ali £10, Ben £25 (total £35 ✓)"], "graph": bar([2, 5], ["Ali", "Ben"], brace="£35")},
     "wedo": {"q": "Share 48 sweets between Amy and Cal in the ratio 5 : 3.", "steps": ["5 + 3 = 8 parts", "48 ÷ 8 = 6 for each part", "Amy 30, Cal 18 (total 48 ✓)"], "graph": bar([5, 3], ["Amy", "Cal"], brace="48")}},
    {"change": "the second share given instead of the first.",
     "method": {"title": "When you know one share", "steps": [["Put the share you know on its boxes.", "3 boxes = £21"], ["Find one box.", "£21 ÷ 3 = £7"], ["Multiply to find the other share and the total.", "4 × £7 = £28; total 7 × £7 = £49"]]},
     "ido": {"q": "Cat and Dan share money in the ratio 3 : 4. Cat gets £21. How much does Dan get? How much is shared altogether?", "steps": ["3 parts = £21", "1 part = £7", "Dan: 4 × £7 = £28. Altogether: 7 × £7 = £49"], "graph": bar([3, 4], ["Cat", "Dan"], right=["£21", "?"])},
     "wedo": {"q": "Eve and Fay share stickers in the ratio 5 : 2. Fay gets 16 stickers. How many does Eve get? How many altogether?", "steps": ["2 parts = 16", "1 part = 8", "Eve: 5 × 8 = 40. Altogether: 7 × 8 = 56"], "graph": bar([5, 2], ["Eve", "Fay"], right=["?", "16"])}},
    {"change": "a bigger first part, and a different difference.",
     "method": {"title": "When you know the difference", "steps": [["The difference is the extra boxes in the bigger share.", "7 − 2 = 5 extra boxes"], ["Divide the difference by the number of extra boxes.", "30 ÷ 5 = 6"], ["Multiply for each share or the total.", "9 × 6 = 54 altogether"]]},
     "ido": {"q": "Gus and Hal share sweets in the ratio 2 : 7. Hal gets 30 more sweets than Gus. How many sweets are there altogether?", "steps": ["7 − 2 = 5 parts = 30", "1 part = 6", "Altogether: 9 × 6 = 54"], "graph": bar([2, 7], ["Gus", "Hal"])},
     "wedo": {"q": "Ivy and Jay share marbles in the ratio 8 : 3. Ivy gets 35 more marbles than Jay. How many marbles are there altogether?", "steps": ["8 − 3 = 5 parts = 35", "1 part = 7", "Altogether: 11 × 7 = 77"], "graph": bar([8, 3], ["Ivy", "Jay"])}}],
   "cloze": {"text": "To share in a ratio, add the parts to find the {total} number of parts. Divide the amount by it to find {one} part. If you know the {difference}, divide it by the extra parts. Check that the shares {add} up to the amount.",
             "extra": ["subtract", "ratio", "fraction"]},
   "mcqs": [
    {"q": "£40 is shared in the ratio 3 : 5. How much is the smaller share?", "opts": ["£15", "£24", "£8", "£5"], "ans": "A",
     "why": ["✓ 8 parts, £5 each: 3 × £5 = £15", "That's 3 × £8: £40 ÷ 5 instead of ÷ 8", "That's £40 ÷ 5", "That's one part"], "notes": "B/C: dividing by one part of the ratio instead of the total parts."},
    {"q": "Red : blue = 4 : 7. There are 18 more blue than red. How many red are there?", "opts": ["24", "18", "6", "42"], "ans": "A",
     "why": ["✓ 3 extra parts = 18, so 1 part = 6 and red = 4 × 6", "18 is the difference, not the red", "That's one part", "That's the blue"], "notes": "C: stopped at one part. D: the wrong share."}],
   "miscons": [
    {"who": "Ava", "task": "Share £60 in the ratio 1 : 3.",
     "lines": ["1 : 3", "£60 ÷ 3 = £20", "1 × £20 = £20 and 3 × £20 = £60", "so the shares are £20 and £60"], "wrong": 1,
     "why": "Ava divided by 3, but the whole is 1 + 3 = 4 parts. Her shares add up to £80, not £60.",
     "fix": ["1 + 3 = 4 parts", "£60 ÷ 4 = £15", "the shares are £15 and £45"],
     "notes": "Ask: add Ava's shares. What should they add up to?"}],
   "activity": {"title": "Share in a ratio", "mins": 7,
    "tiers": {"green": [
       {"q": "Share £20 in the ratio 1 : 3. (1 + 3 = 4 parts.)", "a": "£20 ÷ 4 = £5: £5 and £15"},
       {"q": "Share 30 sweets in the ratio 2 : 3.", "a": "5 parts, 6 each: 12 and 18"},
       {"q": "Share £36 in the ratio 1 : 2 : 3.", "a": "6 parts, £6 each: £6, £12 and £18"}],
     "yellow": [
       {"q": "Share £84 in the ratio 5 : 2.", "a": "7 parts, £12 each: £60 and £24"},
       {"q": "Ali and Bea share money in the ratio 4 : 5. Ali gets £32. How much does Bea get?", "a": "4 parts = £32, 1 part = £8: Bea gets £40"},
       {"q": "Share 120 ml in the ratio 3 : 4 : 5.", "a": "12 parts, 10 ml each: 30 ml, 40 ml and 50 ml"}],
     "red": [
       {"q": "Cat and Dan share sweets in the ratio 3 : 8. Dan gets 35 more sweets than Cat. How many sweets are there altogether?", "a": "5 extra parts = 35, 1 part = 7: 11 × 7 = 77"},
       {"q": "A bag has 60 counters. Red : blue = 1 : 4. How many red counters must be added to make the ratio 1 : 2?", "a": "Red 12, blue 48. For 1 : 2 with 48 blue, red must be 24: add 12"},
       {"q": "A 72 cm piece of wire is bent into a rectangle. Its length : width = 5 : 1. How long is the rectangle?", "a": "Length + width = 36 cm, 6 parts, 6 cm each: length 30 cm"}]},
    "graph": {"tier": "green", **bar([1, 3], ["A", "B"], brace="£20")}},
   "hinge": {"q": "£72 is shared in the ratio 1 : 2 : 5. What is the largest share?", "opts": ["£45", "£40", "£9", "£36"], "ans": "A", "fs": "28",
    "why": ["✓ 8 parts, £9 each: 5 × £9", "That uses 9 parts: count the parts again, 1 + 2 + 5 = 8", "That's one part", "That's half of £72: shared as if there were two people"],
    "notes": "B is the counting slip; C is stopping at one part. Re-model with the bar if many choose C."}},
  {"short": "Ratio in shapes", "title": "Use ratio in shapes", "los": "Objective 2", "sectionAnim": "shapes",
   "concept": {"title": "Shapes tell you the total",
    "points": ["Angles in a triangle and on a straight line add to 180°. Angles around a point add to 360°. That's the total to share.",
               "A rectangle's perimeter is two lengths and two widths. Half the perimeter is one length plus one width, so share half the perimeter.",
               "A line or a stick cut in a ratio: share its whole length."],
    "key": "Find the total from the shape, then share it in the ratio.",
    "graph": tri(40, 60, ["2 parts", "3 parts", "4 parts"]),
    "notes": "Ask: if the angles are 2 : 3 : 4, why can't the biggest be 90°? (4 parts out of 9 is less than half of 180°.)"},
   "pairs": [
    {"change": "a ratio with a 1 in it, and finding every angle.",
     "method": {"title": "Angles in a triangle", "steps": [["The angles add to 180°.", "share 180° in the ratio"], ["Add the parts and find one part.", "2 + 3 + 4 = 9; 180 ÷ 9 = 20°"], ["Multiply for the angle you need.", "4 × 20° = 80°"]]},
     "ido": {"q": "The angles in a triangle are in the ratio 2 : 3 : 4. Find the largest angle.", "steps": ["180° shared in 9 parts", "1 part = 20°", "Largest: 4 × 20° = 80°"], "graph": tri(40, 60, ["2 parts", "3 parts", "4 parts"])},
     "wedo": {"q": "The angles in a triangle are in the ratio 1 : 2 : 7. Find each angle.", "steps": ["180° shared in 10 parts", "1 part = 18°", "18°, 36° and 126°"], "graph": tri(18, 36, ["1 part", "2 parts", "7 parts"])}},
    {"change": "a different ratio and perimeter, where the width is one part.",
     "method": {"title": "Rectangles with sides in a ratio", "steps": [["Halve the perimeter: one length + one width.", "40 ÷ 2 = 20 cm"], ["Share it in the ratio.", "5 parts, 4 cm each"], ["Multiply for each side.", "length 12 cm, width 8 cm"]]},
     "ido": {"q": "A rectangle has length : width = 3 : 2. Its perimeter is 40 cm. Find its length and width.", "steps": ["Length + width = 20 cm", "5 parts, 4 cm each", "Length 12 cm, width 8 cm"], "graph": rect(9, 6, "3 parts", "2 parts")},
     "wedo": {"q": "A rectangle has length : width = 5 : 1. Its perimeter is 36 cm. Find its length and width.", "steps": ["Length + width = 18 cm", "6 parts, 3 cm each", "Length 15 cm, width 3 cm"], "graph": rect(10, 2, "5 parts", "1 part")}},
    {"change": "angles around a point (360°) instead of a straight line (180°), and three parts.",
     "method": {"title": "Angles on a line or around a point", "steps": [["Choose the total: 180° on a line, 360° around a point.", "on a line: 180°"], ["Share it in the ratio.", "6 parts, 30° each"], ["Multiply for each angle.", "30° and 150°"]]},
     "ido": {"q": "Two angles on a straight line are in the ratio 1 : 5. Find both angles.", "steps": ["Angles on a line add to 180°", "6 parts, 30° each", "30° and 150°"]},
     "wedo": {"q": "Three angles around a point are in the ratio 2 : 3 : 4. Find each angle.", "steps": ["Angles around a point add to 360°", "9 parts, 40° each", "80°, 120° and 160°"]}}],
   "cloze": {"text": "The angles in a triangle add up to {180}°, so share 180 in the ratio. Angles around a point add up to {360}°. For a rectangle, one length plus one width is {half} the {perimeter}, so share that in the ratio.",
             "extra": ["90", "area", "double"]},
   "mcqs": [
    {"q": "The angles in a triangle are in the ratio 1 : 1 : 2. What is the largest angle?", "opts": ["90°", "120°", "60°", "45°"], "ans": "A",
     "why": ["✓ 4 parts, 45° each: 2 × 45°", "That shares 360°, not 180°", "That's 180° ÷ 3: the angles aren't equal", "That's one part"], "notes": "B: wrong total. C: ignoring the ratio."},
    {"q": "A rectangle has length : width = 2 : 1. Its perimeter is 30 cm. What is the width?", "opts": ["10 cm", "5 cm", "15 cm", "7.5 cm"], "ans": "B",
     "why": ["That shares all 30 cm between one length and one width", "✓ Length + width = 15 cm, 3 parts: 5 cm each", "That's half the perimeter", "That's 30 ÷ 4: a rectangle isn't a square"], "notes": "A is the key misconception: forgetting there are two lengths and two widths."}],
   "miscons": [
    {"who": "Leo", "task": "A rectangle has length : width = 3 : 1. Its perimeter is 48 cm. Find its length.",
     "lines": ["length : width = 3 : 1", "3 + 1 = 4 parts", "48 ÷ 4 = 12", "length = 3 × 12 = 36 cm"], "wrong": 2,
     "why": "The perimeter has two lengths and two widths. Leo shared all 48 cm between one length and one width. Share half the perimeter, 24 cm.",
     "fix": ["half the perimeter: 48 ÷ 2 = 24", "24 ÷ 4 = 6", "length = 3 × 6 = 18 cm"],
     "notes": "Ask: check Leo's answer. A 36 cm by 12 cm rectangle has what perimeter?"}],
   "activity": {"title": "Ratio in shapes", "mins": 7,
    "tiers": {"green": [
       {"q": "A 45 cm stick is cut into two pieces in the ratio 2 : 7. How long is each piece?", "a": "9 parts, 5 cm each: 10 cm and 35 cm"},
       {"q": "Two angles on a straight line are in the ratio 1 : 2. Find both angles. (Angles on a line add to 180°.)", "a": "3 parts, 60° each: 60° and 120°"},
       {"q": "The angles in a triangle are in the ratio 1 : 2 : 3. Find each angle.", "a": "6 parts, 30° each: 30°, 60° and 90°"}],
     "yellow": [
       {"q": "The angles in a triangle are in the ratio 2 : 5 : 8. Find the largest angle.", "a": "15 parts, 12° each: 96°"},
       {"q": "A rectangle has length : width = 4 : 1. Its perimeter is 50 cm. Find its length and width.", "a": "Length + width = 25 cm, 5 parts: 20 cm and 5 cm"},
       {"q": "Three angles around a point are in the ratio 2 : 3 : 7. Find the smallest angle.", "a": "12 parts, 30° each: 60°"}],
     "red": [
       {"q": "An isosceles triangle has angles in the ratio 2 : 2 : 5. Find the largest angle. Could an isosceles triangle have angles in the ratio 1 : 2 : 3?", "a": "9 parts, 20° each: 100°. No: 30°, 60°, 90° are all different, so no two angles are equal"},
       {"q": "A rectangle has length : width = 3 : 2 and a perimeter of 60 cm. Find its area.", "a": "Length + width = 30 cm, 5 parts of 6 cm: 18 cm × 12 cm = 216 cm²"},
       {"q": "The angles of a quadrilateral are in the ratio 1 : 2 : 3 : 4. What is the largest angle?", "a": "Angles in a quadrilateral add to 360°: 10 parts, 36° each: 144°"}]},
    "graph": {"tier": "green", **whole([2, 7], top="45 cm")}},
   "problem": {"title": "Seeds for the vegetable patch",
    "context": "Jo is making a rectangular vegetable patch with length : width = 5 : 3. She has exactly 32 metres of fencing to go all the way round it. Seeds cost £2 for every square metre.",
    "question": "How much will the seeds cost to cover the whole patch?",
    "think": ["What does the 32 metres of fencing tell you about the rectangle?", "How can you find the length and the width from the ratio?", "What do you need to know to work out the cost of the seeds?"],
    "graph": rect(10, 6, "length: 5 parts", "width: 3 parts"),
    "answer": ["The fence is the perimeter, so length + width = 32 ÷ 2 = 16 metres.", "5 + 3 = 8 parts, so 1 part = 2 metres: length 10 metres, width 6 metres.", "Area = 10 × 6 = 60 square metres, so the seeds cost 60 × £2 = £120."],
    "notes": "Watch for sharing all 32 metres (length 20, width 12) and for finding the perimeter again instead of the area. Ask: what do the seeds cover?"},
   "hinge": {"q": "Three angles around a point are in the ratio 1 : 3 : 5. What is the smallest angle?", "opts": ["40°", "20°", "120°", "200°"], "ans": "A", "fs": "28",
    "why": ["✓ 360° in 9 parts: 40° each", "That shares 180°, not 360°", "That's the middle angle", "That's the largest angle"],
    "notes": "B: wrong total. C/D: read the question, which angle is asked for."}}],
 "tiered": {
  "bronze": [["LO1", "Share £30 in the ratio 1 : 2.", "£10 and £20"],
             ["LO1", "Share 56 in the ratio 3 : 4.", "24 and 32"],
             ["LO1", "Bar model 1 shows £50 shared between A and B. How much does each get?", "5 parts, £10 each: £20 and £30"],
             ["LO2", "Two angles on a straight line are in the ratio 1 : 3. Find both angles.", "45° and 135°"],
             ["LO2", "The angles in a triangle are in the ratio 1 : 1 : 4. Find each angle.", "30°, 30° and 120°"]],
  "silver": [["LO1", "Share £1.20 in the ratio 1 : 5.", "20p and £1"],
             ["LO1", "Two shares are in the ratio 2 : 9. The bigger share is 63. Find the smaller share and the total.", "1 part = 7: 14 and 77"],
             ["LO1", "Two shares are in the ratio 7 : 3. The difference between them is 24. Find both shares.", "4 parts = 24, 1 part = 6: 42 and 18"],
             ["LO2", "A rectangle has length : width = 7 : 3. Its perimeter is 80 cm. Find the length.", "Length + width = 40, 10 parts: 28 cm"],
             ["LO2", "A 1.2 metre ribbon is cut in the ratio 1 : 2 : 3. How long is the longest piece?", "120 cm in 6 parts: 60 cm"]],
  "gold": [["LO2", "The angles of a triangle are in the ratio 2 : 3 : 4. Is the triangle acute, right-angled or obtuse?", "40°, 60°, 80°: acute"],
           ["LO1", "Ann, Ben and Cal share £90 in the ratio 1 : 2 : x. Ann gets £10. Find x.", "9 parts altogether, so x = 9 − 3 = 6"],
           ["LO2", "A rectangle has length : width = 5 : 2. Its area is 90 cm². Find its perimeter.", "5k × 2k = 10k² = 90, k = 3: 15 by 6, perimeter 42 cm"],
           ["LO1", "Red : blue = 2 : 3. After 10 more red are added, red : blue = 4 : 3. How many blue are there?", "Blue stays 3 parts; red goes from 2 to 4 parts, so 2 parts = 10: blue 15"],
           ["LO2", "The sides of a triangle are in the ratio 3 : 4 : 5. Its perimeter is 36 cm. How long is the longest side?", "12 parts, 3 cm each: 15 cm"]]},
 "exitA": [{"q": "Share £63 in the ratio 4 : 5.", "a": "9 parts, £7 each: £28 and £35"},
           {"q": "The angles in a triangle are in the ratio 3 : 4 : 5. Find the largest angle.", "a": "12 parts, 15° each: 75°"}],
 "exitB": [{"q": "Share £56 in the ratio 3 : 4.", "a": "7 parts, £8 each: £24 and £32"},
           {"q": "The angles in a triangle are in the ratio 2 : 3 : 5. Find the largest angle.", "a": "10 parts, 18° each: 90°"}],
 "plenary": {"q": "Amir says: 'Sharing £60 in the ratio 1 : 2 gives the same shares as sharing it in the ratio 2 : 4.' Is he right? Explain with bar models.",
   "follow": "Next lesson: equal proportion. How can a ratio describe a rate, like 3 litres every 2 minutes?",
   "graph": bar([1, 2], ["First", "Second"], txt=["£20", "£20"], brace="£60"),
   "notes": "Yes: 1 : 2 gives £20 and £40; 2 : 4 gives 6 parts of £10, also £20 and £40. Equivalent ratios share an amount the same way. Ask: what about 2 : 3? (No: a different mix.)"},
}
def fix(x):
    if isinstance(x, str): return re.sub(r"(?<![\d.,/])(\d+)/(\d+)(?![\d/])", lambda m: fr(m.group(1), m.group(2)), x)
    if isinstance(x, list): return [fix(y) for y in x]
    if isinstance(x, dict): return {k: (v if k in ("tag", "lines", "fix") else fix(v)) for k, v in x.items()}
    return x
L = fix(L)
json.dump(L, open("/home/claude/web/u6-l3.json", "w"), ensure_ascii=False, indent=1)
print("ok", sum(len(c["pairs"]) for c in L["cycles"]), "pairs")
