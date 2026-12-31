# Unit 4 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "coordinates": k("Coordinates", "A pair of numbers (x, y) that gives the position of a point: x is how far across, y is how far up or down.", "(3, −2): 3 right, 2 down", "A pair (x, y) that gives a position.",
   ["إحداثيات", "স্থানাঙ্ক", "坐标", "Coordonnées", "Współrzędne", "Coordenadas", "Coordonate", "Coordenadas", "Koordinatlar", "Координати", "محددات"]),
 "axis": k("Axis", "One of the two number lines on a grid. The x-axis goes across and the y-axis goes up. More than one axis are axes.", "(0, 4) is on the y-axis", "A number line across or up the grid.",
   ["محور", "অক্ষ", "坐标轴", "Axe", "Oś", "Eixo", "Axă", "Eje", "Eksen", "Вісь", "محور"]),
 "origin": k("Origin", "The point (0, 0), where the axes cross.", "start at the origin to plot a point", "The point (0, 0).",
   ["نقطة الأصل", "মূলবিন্দু", "原点", "Origine", "Początek układu", "Origem", "Origine", "Origen", "Orijin", "Початок координат", "مبدا"]),
 "quadrant": k("Quadrant", "One of the four parts the axes split the grid into.", "(−3, −5) is in the bottom-left quadrant", "One of the four parts of the grid.",
   ["ربع", "চতুর্ভাগ", "象限", "Quadrant", "Ćwiartka", "Quadrante", "Cadran", "Cuadrante", "Bölge", "Чверть", "ربع"]),
 "relationship": k("Relationship", "A rule that connects the x-coordinate and the y-coordinate of a point.", "x + y = 4: (1, 3), (2, 2), (5, −1)", "A rule that connects x and y.",
   ["علاقة", "সম্পর্ক", "关系", "Relation", "Zależność", "Relação", "Relație", "Relación", "İlişki", "Співвідношення", "تعلق"]),
 "horizontal": k("Horizontal", "Going straight across, like the horizon. A horizontal line has an equation like y = 3.", "y = −2 is a horizontal line", "Straight across: y = a number.",
   ["أفقي", "অনুভূমিক", "水平", "Horizontal", "Poziomy", "Horizontal", "Orizontal", "Horizontal", "Yatay", "Горизонтальний", "افقی"]),
 "vertical": k("Vertical", "Going straight up and down. A vertical line has an equation like x = 3.", "x = 4 is a vertical line", "Straight up and down: x = a number.",
   ["رأسي", "উল্লম্ব", "竖直", "Vertical", "Pionowy", "Vertical", "Vertical", "Vertical", "Dikey", "Вертикальний", "عمودی"]),
 "equation of a line": k("Equation of a line", "A rule that every point on the line fits, and no other point does.", "every point on x = 3 has x-coordinate 3", "The rule every point on the line fits.",
   ["معادلة المستقيم", "সরলরেখার সমীকরণ", "直线方程", "Équation d'une droite", "Równanie prostej", "Equação da reta", "Ecuația dreptei", "Ecuación de la recta", "Doğru denklemi", "Рівняння прямої", "خط کی مساوات"]),
 "intersection": k("Intersection", "The point where two lines cross. It is on both lines.", "x = 2 and y = −3 cross at (2, −3)", "Where two lines cross.",
   ["نقطة التقاطع", "ছেদবিন্দু", "交点", "Point d'intersection", "Punkt przecięcia", "Ponto de interseção", "Punct de intersecție", "Punto de intersección", "Kesişim noktası", "Точка перетину", "نقطۂ تقاطع"]),
 "parallel": k("Parallel", "Lines that go in the same direction and never meet. They stay the same distance apart.", "y = 1 and y = 5 are parallel", "Same direction, never meet.",
   ["متوازي", "সমান্তরাল", "平行", "Parallèle", "Równoległy", "Paralelo", "Paralel", "Paralelo", "Paralel", "Паралельний", "متوازی"]),
}
