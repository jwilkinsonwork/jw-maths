# Unit 1 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "sequence": k("Sequence", "A list of numbers (or patterns) in order, that follow a rule.", "3, 7, 11, 15, …", "A list in order that follows a rule.",
   ["متتالية", "অনুক্রম", "数列", "Suite", "Ciąg", "Sequência", "Șir", "Sucesión", "Dizi", "Послідовність", "ترتیب"]),
 "term": k("Term", "One of the numbers in a sequence.", "in 3, 7, 11, … the 2nd term is 7", "One number in a sequence.",
   ["حد", "পদ", "项", "Terme", "Wyraz", "Termo", "Termen", "Término", "Terim", "Член", "رکن"]),
 "constant difference": k("Constant difference", "The same amount added (or subtracted) each time to get from one term to the next.", "3, 7, 11, 15: the difference is always +4", "The same jump every time.",
   ["فرق ثابت", "ধ্রুব অন্তর", "公差", "Différence constante", "Stała różnica", "Diferença constante", "Diferență constantă", "Diferencia constante", "Sabit fark", "Стала різниця", "مستقل فرق"]),
 "multiple": k("Multiple", "The result of multiplying a number by a whole number: a number in its times table.", "multiples of 4: 4, 8, 12, 16, …", "A number in a times table.",
   ["مضاعف", "গুণিতক", "倍数", "Multiple", "Wielokrotność", "Múltiplo", "Multiplu", "Múltiplo", "Kat", "Кратне", "اضعاف"]),
 "number grid": k("Number grid", "Numbers written in order in rows of the same length. Each column makes a sequence.", "a 5-column grid: 1–5, 6–10, 11–15, …", "Numbers in rows; each column is a sequence.",
   ["شبكة أعداد", "সংখ্যা গ্রিড", "数字表格", "Grille de nombres", "Siatka liczb", "Grelha de números", "Grilă de numere", "Cuadrícula de números", "Sayı tablosu", "Числова сітка", "عددی جال"]),
 "position": k("Position", "Where a term is in a sequence: 1st, 2nd, 3rd, …", "in 3, 7, 11, the term in position 3 is 11", "Where a term is: 1st, 2nd, 3rd.",
   ["موقع", "অবস্থান", "位置", "Rang", "Pozycja", "Posição", "Poziție", "Posición", "Sıra", "Позиція", "مقام"]),
 "tracking calculation": k("Tracking calculation", "A calculation that shows how a term is made from its position, without working it out.", "the 3rd term: 4 × 3 − 1", "Shows how a term is made from its position.",
   ["حساب التتبع", "ট্র্যাকিং হিসাব", "追踪算式", "Calcul de suivi", "Obliczenie śledzące", "Cálculo de rastreio", "Calcul de urmărire", "Cálculo de seguimiento", "İzleme hesabı", "Відстежувальне обчислення", "ٹریکنگ حساب"]),
 "linear sequence": k("Linear sequence", "A sequence that goes up or down by the same amount each time (a constant difference).", "5, 8, 11, 14, … (+3 each time)", "Goes up or down by the same amount.",
   ["متتالية خطية", "রৈখিক অনুক্রম", "线性数列", "Suite linéaire", "Ciąg arytmetyczny", "Sequência linear", "Șir liniar", "Sucesión lineal", "Doğrusal dizi", "Лінійна послідовність", "خطی ترتیب"]),
 "position-to-term rule": k("Position-to-term rule", "A rule that turns a term's position, n, into the term.", "4n − 1: position 3 → 4 × 3 − 1 = 11", "Turns the position into the term.",
   ["قاعدة الموقع إلى الحد", "অবস্থান থেকে পদ নিয়ম", "位置到项的规则", "Règle du rang au terme", "Reguła pozycja–wyraz", "Regra posição–termo", "Regula poziție–termen", "Regla posición–término", "Sıradan terime kural", "Правило «позиція–член»", "مقام سے رکن کا قاعدہ"]),
 "term-to-term rule": k("Term-to-term rule", "A rule that tells you how to get from one term to the next.", "start at 2, then × 3: 2, 6, 18, 54", "How to get from one term to the next.",
   ["قاعدة الحد إلى الحد", "পদ থেকে পদ নিয়ম", "项到项的规则", "Règle de terme à terme", "Reguła wyraz–wyraz", "Regra termo–termo", "Regula termen–termen", "Regla término a término", "Terimden terime kural", "Правило «член–член»", "رکن سے رکن کا قاعدہ"]),
 "descending": k("Descending", "Going down: each term is smaller than the one before.", "20, 17, 14, 11, …", "Going down.",
   ["تنازلي", "অবরোহী", "递减", "Décroissant", "Malejący", "Decrescente", "Descrescător", "Descendente", "Azalan", "Спадна", "گھٹتا ہوا"]),
 "non-linear": k("Non-linear", "A sequence whose differences are not all the same.", "1, 4, 9, 16, … (+3, +5, +7)", "The differences change.",
   ["غير خطية", "অরৈখিক", "非线性", "Non linéaire", "Nieliniowy", "Não linear", "Neliniar", "No lineal", "Doğrusal olmayan", "Нелінійна", "غیر خطی"]),
 "generalise": k("Generalise", "Find a rule that works for every case, not just the ones you have checked.", "every term is 4 × position − 1", "Find a rule that always works.",
   ["تعميم", "সাধারণীকরণ", "概括", "Généraliser", "Uogólniać", "Generalizar", "A generaliza", "Generalizar", "Genelleme", "Узагальнювати", "عمومیت دینا"]),
}
