# Unit 2 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "expression": k("Expression", "Numbers, letters and operations with no equals sign. Its value depends on the letters.", "3x + 2 (when x = 4 it is 14)", "Letters and numbers with no equals sign.",
   ["تعبير جبري", "রাশি", "表达式", "Expression", "Wyrażenie", "Expressão", "Expresie", "Expresión", "İfade", "Вираз", "جبری عبارت"]),
 "variable": k("Variable", "A letter that stands for a number that can change.", "in 3x + 2, x is the variable", "A letter for a number that can change.",
   ["متغير", "চলক", "变量", "Variable", "Zmienna", "Variável", "Variabilă", "Variable", "Değişken", "Змінна", "متغیر"]),
 "substitute": k("Substitute", "Replace a letter with a number, then work out the value.", "x = 4: 3x + 2 = 3 × 4 + 2 = 14", "Put a number in place of a letter.",
   ["يعوّض", "প্রতিস্থাপন করা", "代入", "Substituer", "Podstawić", "Substituir", "A înlocui", "Sustituir", "Yerine koymak", "Підставляти", "قیمت رکھنا"]),
 "equation": k("Equation", "Two things that are equal, joined by =. It is true only for certain values of the letter.", "3x + 2 = 14 is true only when x = 4", "Two equal things joined by =.",
   ["معادلة", "সমীকরণ", "方程", "Équation", "Równanie", "Equação", "Ecuație", "Ecuación", "Denklem", "Рівняння", "مساوات"]),
 "solution": k("Solution", "The value of the letter that makes an equation true.", "3x + 2 = 14 has the solution x = 4", "The value that makes an equation true.",
   ["حل", "সমাধান", "解", "Solution", "Rozwiązanie", "Solução", "Soluție", "Solución", "Çözüm", "Розв'язок", "حل"]),
 "identity": k("Identity", "Two expressions that are equal for every value of the letter. It uses the sign ≡.", "2(x + 3) ≡ 2x + 6", "True for every value of the letter.",
   ["متطابقة", "অভেদ", "恒等式", "Identité", "Tożsamość", "Identidade", "Identitate", "Identidad", "Özdeşlik", "Тотожність", "مماثلت"]),
 "unknown": k("Unknown", "A letter in an equation whose value we want to find.", "in x + 5 = 12, x is the unknown (x = 7)", "The letter we want to find.",
   ["مجهول", "অজ্ঞাত রাশি", "未知数", "Inconnue", "Niewiadoma", "Incógnita", "Necunoscută", "Incógnita", "Bilinmeyen", "Невідоме", "نامعلوم"]),
 "coefficient": k("Coefficient", "The number in front of a letter: it multiplies the letter.", "in 5x − 3, the coefficient of x is 5", "The number that multiplies a letter.",
   ["معامل", "সহগ", "系数", "Coefficient", "Współczynnik", "Coeficiente", "Coeficient", "Coeficiente", "Katsayı", "Коефіцієнт", "عددی سر"]),
 "inverse operation": k("Inverse operation", "The operation that undoes another: + and − undo each other, × and ÷ undo each other.", "x + 5 = 12: subtract 5 to undo + 5", "The operation that undoes another.",
   ["العملية العكسية", "বিপরীত প্রক্রিয়া", "逆运算", "Opération inverse", "Działanie odwrotne", "Operação inversa", "Operație inversă", "Operación inversa", "Ters işlem", "Обернена дія", "الٹا عمل"]),
 "balance": k("Balance", "Doing the same thing to both sides of an equation keeps it true.", "3x + 2 = 14 → take 2 from both sides → 3x = 12", "Do the same to both sides.",
   ["توازن", "ভারসাম্য", "平衡", "Équilibre", "Równowaga", "Equilíbrio", "Echilibru", "Equilibrio", "Denge", "Рівновага", "توازن"]),
 "bar model": k("Bar model", "Bars drawn to show how amounts are made up, so you can see what is unknown.", "a bar of 14 split into x, x, x and 2", "Bars that show how amounts fit together.",
   ["نموذج الأشرطة", "বার মডেল", "条形模型", "Modèle en barres", "Model paskowy", "Modelo de barras", "Model cu bare", "Modelo de barras", "Çubuk model", "Стрічкова модель", "بار ماڈل"]),
 "perimeter": k("Perimeter", "The total distance around the outside of a shape.", "a rectangle 5 by 3 has perimeter 5 + 3 + 5 + 3 = 16", "The distance around a shape.",
   ["المحيط", "পরিসীমা", "周长", "Périmètre", "Obwód", "Perímetro", "Perimetru", "Perímetro", "Çevre", "Периметр", "احاطہ"]),
}
