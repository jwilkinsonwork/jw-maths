# Year 7 Unit 1 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "place value": k("Place value", "What a digit is worth because of the column it is in. Each column is worth 10 times the column to its right.", "in 3,472 the 4 is worth 400", "What a digit is worth because of its column.",
   ["القيمة المكانية", "স্থানীয় মান", "位值", "Valeur de position", "Wartość pozycyjna", "Valor posicional", "Valoare pozițională", "Valor posicional", "Basamak değeri", "Розрядне значення", "مقامی قیمت"]),
 "digit": k("Digit", "One of the symbols 0 to 9 used to write numbers.", "2,047 has the digits 2, 0, 4 and 7", "One of the symbols 0 to 9.",
   ["رقم", "অঙ্ক", "数字（0到9）", "Chiffre", "Cyfra", "Algarismo", "Cifră", "Dígito", "Rakam", "Цифра", "ہندسہ"]),
 "integer": k("Integer", "A whole number. It can be positive, negative or zero.", "−3, 0 and 7 are integers; 2.5 is not", "A whole number: positive, negative or zero.",
   ["عدد صحيح", "পূর্ণসংখ্যা", "整数", "Nombre entier", "Liczba całkowita", "Número inteiro", "Număr întreg", "Número entero", "Tam sayı", "Ціле число", "صحیح عدد"]),
 "exchange": k("Exchange", "Swap 1 of a column for 10 of the column to its right, or 10 for 1 the other way. The number stays the same.", "1 hundred = 10 tens, so 345 = 2 hundreds, 14 tens, 5 ones", "Swap 1 in a column for 10 in the next column.",
   ["مبادلة", "বিনিময়", "兑换（1个换10个）", "Échanger", "Wymienić", "Trocar", "A schimba", "Canjear", "Bozmak (değiştirmek)", "Розміняти", "تبادلہ کرنا"]),
 "partition": k("Partition", "Split a number into parts, such as the value of each digit.", "3,472 = 3,000 + 400 + 70 + 2", "Split a number into parts.",
   ["تجزئة", "বিভাজন", "拆分", "Décomposer", "Rozłożyć", "Decompor", "A descompune", "Descomponer", "Ayrıştırmak", "Розкласти", "تقسیم کرنا"]),
 "column method": k("Column method", "A written way to add or subtract: line the numbers up in place value columns and work from the right.", "ones under ones, tens under tens", "Line numbers up in columns and work from the right.",
   ["طريقة الأعمدة", "কলাম পদ্ধতি", "竖式计算", "Méthode en colonnes", "Działanie pisemne (w słupku)", "Conta armada", "Metoda în coloană", "Método en columnas", "Alt alta işlem", "Обчислення стовпчиком", "کالم کا طریقہ"]),
 "carry": k("Carry", "When a column adds to 10 or more, exchange 10 for 1 and write that 1 in the next column.", "8 + 7 = 15: write 5, carry 1", "Move 1 into the next column after making 10 or more.",
   ["الحمل (نقل رقم)", "হাতে রাখা", "进位", "Retenue", "Przeniesienie", "Vai um (transporte)", "Transport (ține minte)", "Llevar", "Elde", "Перенесення", "حاصل لے جانا"]),
 "difference": k("Difference", "How much bigger one number is than another. Subtract the smaller from the bigger.", "the difference between 4,103 and 2,976 is 1,127", "How much bigger one number is than another.",
   ["الفرق", "পার্থক্য", "差", "Différence", "Różnica", "Diferença", "Diferență", "Diferencia", "Fark", "Різниця", "فرق"]),
 "inverse": k("Inverse", "The operation that undoes another. Addition and subtraction are inverses, so you can check one with the other.", "check 625 − 268 = 357 with 357 + 268 = 625", "The operation that undoes another.",
   ["العملية العكسية", "বিপরীত প্রক্রিয়া", "逆运算", "Opération inverse", "Działanie odwrotne", "Operação inversa", "Operație inversă", "Operación inversa", "Ters işlem", "Обернена дія", "الٹا عمل"]),
}
