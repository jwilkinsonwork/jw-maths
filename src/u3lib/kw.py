# Unit 3 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "inequality": k("Inequality", "A statement that one amount is bigger or smaller than another, using <, >, ≤ or ≥.", "x > 3: x is greater than 3", "Uses <, >, ≤ or ≥ to compare two amounts.",
   ["متباينة", "অসমতা", "不等式", "Inéquation", "Nierówność", "Inequação", "Inecuație", "Desigualdad", "Eşitsizlik", "Нерівність", "عدم مساوات"]),
 "integer": k("Integer", "A whole number. It can be positive, negative or zero.", "−3, 0 and 7 are integers; 2.5 is not", "A whole number: positive, negative or zero.",
   ["عدد صحيح", "পূর্ণসংখ্যা", "整数", "Nombre entier", "Liczba całkowita", "Número inteiro", "Număr întreg", "Número entero", "Tam sayı", "Ціле число", "صحیح عدد"]),
 "set": k("Set", "A collection of numbers. An inequality describes a set: every number that makes it true.", "x > 3 is the set of all numbers greater than 3", "A collection of numbers.",
   ["مجموعة", "সেট", "集合", "Ensemble", "Zbiór", "Conjunto", "Mulțime", "Conjunto", "Küme", "Множина", "سیٹ"]),
 "open circle": k("Open circle", "An empty circle on a number line. The number is NOT in the set: use it for < and >.", "x > 2: open circle at 2", "Empty circle: the number is not included.",
   ["دائرة مفتوحة", "খোলা বৃত্ত", "空心圆", "Cercle vide", "Puste kółko", "Círculo aberto", "Cerc gol", "Círculo abierto", "Boş daire", "Порожній кружок", "کھلا دائرہ"]),
 "filled circle": k("Filled circle", "A coloured-in circle on a number line. The number IS in the set: use it for ≤ and ≥. Also called a closed circle.", "x ≥ 2: filled circle at 2", "Coloured-in circle: the number is included.",
   ["دائرة مظللة", "ভরাট বৃত্ত", "实心圆", "Cercle plein", "Zamalowane kółko", "Círculo fechado", "Cerc plin", "Círculo relleno", "Dolu daire", "Зафарбований кружок", "بھرا ہوا دائرہ"]),
 "substitute": k("Substitute", "Replace a letter with a number, then work out the value.", "x = 5: 2x + 3 = 2 × 5 + 3 = 13", "Put a number in place of a letter.",
   ["يعوّض", "প্রতিস্থাপন করা", "代入", "Substituer", "Podstawić", "Substituir", "A înlocui", "Sustituir", "Yerine koymak", "Підставляти", "قیمت رکھنا"]),
 "satisfy": k("Satisfy", "A value satisfies an inequality when substituting it makes the inequality true.", "x = 5 satisfies 2x + 3 > 11, because 13 > 11", "Makes the inequality true.",
   ["يحقق", "সিদ্ধ করা", "满足", "Vérifier", "Spełniać", "Satisfazer", "A satisface", "Satisfacer", "Sağlamak", "Задовольняти", "پورا کرنا"]),
 "boundary": k("Boundary", "The value where both sides of an inequality are equal: where it changes from true to false.", "2x + 3 > 11: the boundary is x = 4", "Where both sides are equal.",
   ["القيمة الحدية", "সীমানা মান", "临界值", "Valeur limite", "Wartość graniczna", "Valor limite", "Valoare limită", "Valor límite", "Sınır değeri", "Межове значення", "حدی قیمت"]),
 "solution set": k("Solution set", "All the values that satisfy an inequality, written as an inequality in x.", "2x + 3 > 11: the solution set is x > 4", "All the values that make it true.",
   ["مجموعة الحل", "সমাধান সেট", "解集", "Ensemble des solutions", "Zbiór rozwiązań", "Conjunto solução", "Mulțimea soluțiilor", "Conjunto solución", "Çözüm kümesi", "Множина розв'язків", "حل کا سیٹ"]),
 "counterexample": k("Counterexample", "One value that shows a statement is not always true.", "‘2x > x for every x’: x = −1 gives −2 > −1, which is false", "One value that proves a statement wrong.",
   ["مثال مضاد", "বিপরীত উদাহরণ", "反例", "Contre-exemple", "Kontrprzykład", "Contraexemplo", "Contraexemplu", "Contraejemplo", "Karşı örnek", "Контрприклад", "مخالف مثال"]),
}
