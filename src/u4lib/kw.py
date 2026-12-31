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
}
