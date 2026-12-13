# Unit 13 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "centre": k("Centre", "The point in the middle of a circle. Every point on the circle is the same distance from it.", "O is the centre of the circle", "The middle point of a circle.",
   ["المركز", "কেন্দ্র", "圆心", "Centre", "Środek", "Centro", "Centru", "Centro", "Merkez", "Центр", "مرکز"]),
 "radius": k("Radius", "A straight line from the centre of a circle to the circle. Every radius of a circle is the same length.", "radius 5 cm", "From the centre to the edge.",
   ["نصف القطر", "ব্যাসার্ধ", "半径", "Rayon", "Promień", "Raio", "Rază", "Radio", "Yarıçap", "Радіус", "رداس"]),
 "diameter": k("Diameter", "A straight line across a circle through the centre. It is twice the radius.", "radius 5 cm, so diameter 10 cm", "Across the circle through the centre: 2 radii.",
   ["القطر", "ব্যাস", "直径", "Diamètre", "Średnica", "Diâmetro", "Diametru", "Diámetro", "Çap", "Діаметр", "قطر"]),
 "circumference": k("Circumference", "The distance all the way round a circle: its perimeter.", "the circumference of a bike wheel", "The distance round a circle.",
   ["محيط الدائرة", "পরিধি", "圆周", "Circonférence", "Obwód okręgu", "Circunferência", "Circumferință", "Circunferencia", "Çember çevresi", "Довжина кола", "محیط"]),
 "chord": k("Chord", "A straight line joining two points on a circle. The diameter is the longest chord.", "AB joins two points on the circle", "A line joining two points on the circle.",
   ["وتر", "জ্যা", "弦", "Corde", "Cięciwa", "Corda", "Coardă", "Cuerda", "Kiriş", "Хорда", "وتر"]),
 "arc": k("Arc", "Part of the circumference of a circle.", "the curved edge of a slice of pizza", "Part of the way round a circle.",
   ["قوس", "বৃত্তচাপ", "弧", "Arc", "Łuk", "Arco", "Arc", "Arco", "Yay", "Дуга", "قوس"]),
 "tangent": k("Tangent", "A straight line that touches a circle at one point without crossing it.", "a ruler resting against a coin", "A line that just touches the circle once.",
   ["مماس", "স্পর্শক", "切线", "Tangente", "Styczna", "Tangente", "Tangentă", "Tangente", "Teğet", "Дотична", "مماس"]),
 "sector": k("Sector", "The part of a circle between two radii and an arc, like a slice of pizza.", "a quarter of a circle is a sector", "A slice between two radii.",
   ["قطاع دائري", "বৃত্তকলা", "扇形", "Secteur", "Wycinek koła", "Setor circular", "Sector de cerc", "Sector circular", "Daire dilimi", "Сектор", "قطاع"]),
 "segment": k("Segment", "The part of a circle cut off by a chord.", "the piece cut off when you slice straight across a round cake", "The part cut off by a chord.",
   ["قطعة دائرية", "বৃত্তাংশ", "弓形", "Segment circulaire", "Odcinek koła", "Segmento circular", "Segment de cerc", "Segmento circular", "Daire parçası", "Сегмент", "قطعہ"]),
 "isosceles triangle": k("Isosceles triangle", "A triangle with two equal sides. The two angles opposite them (the base angles) are equal.", "two radii and a chord", "Two equal sides, two equal angles.",
   ["مثلث متساوي الساقين", "সমদ্বিবাহু ত্রিভুজ", "等腰三角形", "Triangle isocèle", "Trójkąt równoramienny", "Triângulo isósceles", "Triunghi isoscel", "Triángulo isósceles", "İkizkenar üçgen", "Рівнобедрений трикутник", "مساوی الساقین مثلث"]),
 "equilateral triangle": k("Equilateral triangle", "A triangle with three equal sides. Every angle is 60°.", "two equal circles through each other's centres", "Three equal sides, all angles 60°.",
   ["مثلث متساوي الأضلاع", "সমবাহু ত্রিভুজ", "等边三角形", "Triangle équilatéral", "Trójkąt równoboczny", "Triângulo equilátero", "Triunghi echilateral", "Triángulo equilátero", "Eşkenar üçgen", "Рівносторонній трикутник", "متساوی الاضلاع مثلث"]),
}
