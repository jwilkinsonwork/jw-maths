# Unit 7 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "piecewise graph": k("Piecewise graph", "A graph made of straight sections joined end to end, because the rate changes part-way.", "fill fast for 4 minutes, then slowly", "Straight sections joined end to end.",
   ["تمثيل بياني متعدد القطع", "খণ্ডিত লেখচিত্র", "分段图像", "Graphique par morceaux", "Wykres przedziałami liniowy", "Gráfico por partes", "Grafic pe porțiuni", "Gráfica por tramos", "Parçalı grafik", "Кусковий графік", "ٹکڑوں والا گراف"]),
 "section": k("Section", "One straight part of a piecewise graph, with its own rate.", "(0, 0) to (4, 40) is the first section", "One straight part with its own rate.",
   ["جزء", "অংশ", "段", "Segment", "Odcinek", "Troço", "Porțiune", "Tramo", "Bölüm", "Відрізок", "حصہ"]),
 "changing rate": k("Changing rate", "When the rate is different at different times, so the graph changes steepness.", "10 litres a minute, then 5 litres a minute", "The rate is different at different times.",
   ["معدل متغير", "পরিবর্তনশীল হার", "变化的速率", "Taux variable", "Zmienne tempo", "Taxa variável", "Rată variabilă", "Tasa variable", "Değişen hız", "Змінний темп", "بدلتی شرح"]),
 "x-intercept": k("x-intercept", "Where a graph meets the x-axis: when the value is 0.", "(8, 0): the battery is empty after 8 hours", "Where the graph meets the x-axis: the value is 0.",
   ["المقطع السيني", "x-ছেদক", "x轴截距", "Abscisse à l'origine", "Punkt przecięcia z osią x", "Interseção com o eixo x", "Intersecția cu axa x", "Intersección con el eje x", "x-kesişimi", "Перетин з віссю x", "x-قطع"]),
 "y-intercept": k("y-intercept", "Where a graph meets the y-axis: the value at the start, when x is 0.", "(0, 100): fully charged at the start", "Where the graph meets the y-axis: the starting value.",
   ["المقطع الصادي", "y-ছেদক", "y轴截距", "Ordonnée à l'origine", "Punkt przecięcia z osią y", "Ordenada na origem", "Ordonata la origine", "Ordenada al origen", "y-kesişimi", "Перетин з віссю y", "y-قطع"]),
 "negative gradient": k("Negative gradient", "A line that goes down from left to right: the amount is falling.", "a bath draining at 8 litres a minute: gradient −8", "Goes down from left to right: falling.",
   ["ميل سالب", "ঋণাত্মক ঢাল", "负斜率", "Pente négative", "Nachylenie ujemne", "Declive negativo", "Pantă negativă", "Pendiente negativa", "Negatif eğim", "Від'ємний кутовий коефіцієнт", "منفی ڈھلوان"]),
 "zero gradient": k("Zero gradient", "A flat, horizontal line: nothing is changing.", "a bath left standing: the water stays at 60 litres", "Flat: nothing is changing.",
   ["ميل صفري", "শূন্য ঢাল", "零斜率", "Pente nulle", "Nachylenie zerowe", "Declive nulo", "Pantă zero", "Pendiente cero", "Sıfır eğim", "Нульовий кутовий коефіцієнт", "صفر ڈھلوان"]),
 "rate of change": k("Rate of change", "How fast something changes: the change in y ÷ the change in x, with units.", "−40 litres in 5 minutes: −8 litres per minute", "How fast something changes, with units.",
   ["معدل التغير", "পরিবর্তনের হার", "变化率", "Taux de variation", "Tempo zmian", "Taxa de variação", "Rata de schimbare", "Tasa de cambio", "Değişim hızı", "Швидкість зміни", "تبدیلی کی شرح"]),
 "increasing": k("Increasing", "Going up: the amount gets bigger as time goes on. The gradient is positive.", "a bath filling", "Going up: the gradient is positive.",
   ["متزايد", "বৃদ্ধিমান", "递增", "Croissant", "Rosnący", "Crescente", "Crescător", "Creciente", "Artan", "Зростаючий", "بڑھتا ہوا"]),
 "decreasing": k("Decreasing", "Going down: the amount gets smaller as time goes on. The gradient is negative.", "a candle burning down", "Going down: the gradient is negative.",
   ["متناقص", "হ্রাসমান", "递减", "Décroissant", "Malejący", "Decrescente", "Descrescător", "Decreciente", "Azalan", "Спадний", "گھٹتا ہوا"]),
 "sketch": k("Sketch", "A quick graph that shows the shape (going up or down, steep or gentle, straight or curved) without exact values.", "a sketch of a bath filling then draining", "A quick graph showing the shape, not exact values.",
   ["رسم تقريبي", "নকশা", "草图", "Esquisse", "Szkic", "Esboço", "Schiță", "Bosquejo", "Taslak çizim", "Ескіз", "خاکہ"]),
 "curve": k("Curve", "A graph that bends. Its steepness keeps changing, so the rate keeps changing.", "water level in a round vase", "A bending graph: the rate keeps changing.",
   ["منحنى", "বক্ররেখা", "曲线", "Courbe", "Krzywa", "Curva", "Curbă", "Curva", "Eğri", "Крива", "منحنی"]),
 "steepness": k("Steepness", "How sharply a graph goes up or down. Steeper means a faster rate.", "the narrow part of a vase fills faster: steeper", "How sharply it rises or falls: the rate.",
   ["شدة الانحدار", "খাড়াভাব", "陡度", "Inclinaison", "Stromość", "Inclinação", "Înclinare", "Inclinación", "Diklik", "Крутизна", "ڈھلان کی تیزی"]),
 "constant rate": k("Constant rate", "A rate that stays the same, so the graph is a straight line.", "15 litres every minute", "Stays the same: a straight line.",
   ["معدل ثابت", "স্থির হার", "恒定速率", "Taux constant", "Stałe tempo", "Taxa constante", "Rată constantă", "Tasa constante", "Sabit hız", "Сталий темп", "مستقل شرح"]),
}
