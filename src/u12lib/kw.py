# Unit 12 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "bearing": k("Bearing", "A direction, given as an angle measured clockwise from north.", "east is on a bearing of 090°", "An angle measured clockwise from north.",
   ["زاوية الاتجاه", "বিয়ারিং", "方位角", "Relèvement", "Namiar", "Rumo", "Azimut", "Rumbo", "Kerteriz", "Азимут", "سمتی زاویہ"]),
 "north": k("North", "The direction bearings are measured from. On a map it is usually straight up.", "a north line is drawn at each point", "The direction 000°.",
   ["الشمال", "উত্তর", "北", "Nord", "Północ", "Norte", "Nord", "Norte", "Kuzey", "Північ", "شمال"]),
 "clockwise": k("Clockwise", "Turning the same way as the hands of a clock.", "from north, clockwise, you reach east, then south", "The way a clock's hands turn.",
   ["باتجاه عقارب الساعة", "ঘড়ির কাঁটার দিকে", "顺时针", "Sens des aiguilles d'une montre", "Zgodnie z ruchem wskazówek zegara", "Sentido horário", "În sensul acelor de ceasornic", "En el sentido de las agujas del reloj", "Saat yönünde", "За годинниковою стрілкою", "گھڑی کی سمت"]),
 "compass point": k("Compass point", "One of the directions on a compass: N, E, S, W and the ones between them (NE, SE, SW, NW).", "SE is halfway between south and east: 135°", "N, NE, E, SE, S, SW, W or NW.",
   ["نقطة البوصلة", "কম্পাসের দিক", "罗盘方位", "Point cardinal", "Kierunek główny", "Ponto cardeal", "Punct cardinal", "Punto cardinal", "Ana yön", "Сторона світу", "قطب نما کی سمت"]),
 "three-figure bearing": k("Three-figure bearing", "A bearing is always written with three figures, so small angles get zeros in front.", "40° clockwise from north is written 040°", "A bearing written with three digits.",
   ["اتجاه بثلاثة أرقام", "তিন অঙ্কের বিয়ারিং", "三位数方位角", "Relèvement à trois chiffres", "Namiar trzycyfrowy", "Rumo de três dígitos", "Azimut cu trei cifre", "Rumbo de tres cifras", "Üç basamaklı kerteriz", "Тризначний азимут", "تین ہندسی سمتی زاویہ"]),
 "polar grid": k("Polar grid", "A grid of circles around a centre, with lines going out from the centre at equal angles.", "a point 3 rings out on the 060° line", "Circles and lines out from a centre.",
   ["شبكة قطبية", "পোলার গ্রিড", "极坐标网格", "Grille polaire", "Siatka biegunowa", "Grelha polar", "Grilă polară", "Cuadrícula polar", "Kutupsal ızgara", "Полярна сітка", "قطبی گرڈ"]),
 "distance": k("Distance", "How far apart two places are. A bearing and a distance together describe a position.", "5 km on a bearing of 120°", "How far it is from one place to another.",
   ["مسافة", "দূরত্ব", "距离", "Distance", "Odległość", "Distância", "Distanță", "Distancia", "Uzaklık", "Відстань", "فاصلہ"]),
 "back bearing": k("Back bearing", "The bearing for the journey back the other way. It differs from the first bearing by 180°.", "A from B is 060°, so B from A is 240°", "The bearing of the return journey: ± 180°.",
   ["الاتجاه المعاكس", "বিপরীত বিয়ারিং", "反方位角", "Relèvement inverse", "Namiar odwrotny", "Rumo inverso", "Azimut invers", "Rumbo inverso", "Ters kerteriz", "Зворотний азимут", "الٹا سمتی زاویہ"]),
 "parallel lines": k("Parallel lines", "Lines that go in the same direction and never meet. All north lines are parallel.", "the north lines at A and B", "Lines that never meet.",
   ["خطوط متوازية", "সমান্তরাল রেখা", "平行线", "Droites parallèles", "Proste równoległe", "Retas paralelas", "Drepte paralele", "Rectas paralelas", "Paralel doğrular", "Паралельні прямі", "متوازی خطوط"]),
 "alternate angles": k("Alternate angles", "Angles on opposite sides of a line that crosses two parallel lines, in a Z shape. They are equal.", "a Z between two north lines", "Equal angles in a Z shape.",
   ["زوايا متبادلة", "একান্তর কোণ", "内错角", "Angles alternes-internes", "Kąty naprzemianległe", "Ângulos alternos", "Unghiuri alterne", "Ángulos alternos", "İç ters açılar", "Різносторонні кути", "متبادل زاویے"]),
 "co-interior angles": k("Co-interior angles", "Angles between two parallel lines on the same side of a line crossing them, in a C shape. They add up to 180°.", "a C between two north lines", "Angles in a C shape that add up to 180°.",
   ["زوايا متحالفة", "সহ-অন্তঃস্থ কোণ", "同旁内角", "Angles co-intérieurs", "Kąty jednostronne", "Ângulos colaterais internos", "Unghiuri interne de aceeași parte", "Ángulos conjugados internos", "Karşı durumlu açılar", "Односторонні кути", "ہم داخلی زاویے"]),
 "intersection": k("Intersection", "The point where two lines (or a line and a curve) cross.", "the lines of two bearings meet at one point", "Where lines cross.",
   ["تقاطع", "ছেদবিন্দু", "交点", "Intersection", "Punkt przecięcia", "Interseção", "Intersecție", "Intersección", "Kesişim", "Перетин", "تقاطع"]),
 "locus": k("Locus", "All the points that follow a rule. Points a fixed distance from a point make a circle.", "points 3 km from A: a circle", "All the points that follow a rule.",
   ["المحل الهندسي", "সঞ্চারপথ", "轨迹", "Lieu géométrique", "Miejsce geometryczne", "Lugar geométrico", "Loc geometric", "Lugar geométrico", "Geometrik yer", "Геометричне місце точок", "محل"]),
}
