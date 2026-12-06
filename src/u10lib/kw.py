# Unit 10 key words: meaning, example, match text and translations (ar, bn, zh, fr, pl, pt, ro, es, tr, uk, ur)
def k(word, meaning, eg, match, tr):
    keys = ["ar", "bn", "zh", "fr", "pl", "pt", "ro", "es", "tr", "uk", "ur"]
    return {"word": word, "meaning": meaning, "eg": eg, "match": match, "tr": dict(zip(keys, tr))}
KW = {
 "variable": k("Variable", "A quantity that can change from one person or object to the next, such as height or age.", "height, shoe size, test score", "Something measured that can change.",
   ["متغير", "চলক", "变量", "Variable", "Zmienna", "Variável", "Variabilă", "Variable", "Değişken", "Змінна", "متغیر"]),
 "univariate data": k("Univariate data", "Data about one variable for each person or object.", "the heights of 30 students", "One value for each person or object.",
   ["بيانات أحادية المتغير", "এক-চলকের উপাত্ত", "单变量数据", "Données univariées", "Dane jednowymiarowe", "Dados univariados", "Date univariate", "Datos univariantes", "Tek değişkenli veri", "Одновимірні дані", "یک متغیری اعداد"]),
 "bivariate data": k("Bivariate data", "Data with two connected values for each person or object.", "each student's height and shoe size", "Two connected values for each person or object.",
   ["بيانات ثنائية المتغير", "দ্বি-চলকের উপাত্ত", "双变量数据", "Données bivariées", "Dane dwuwymiarowe", "Dados bivariados", "Date bivariate", "Datos bivariantes", "İki değişkenli veri", "Двовимірні дані", "دو متغیری اعداد"]),
 "scatter graph": k("Scatter graph", "A graph of bivariate data: each cross is one person or object, plotted using its two values.", "a cross at (150, 6) for a student 150 cm tall with shoe size 6", "Each cross shows one object's two values.",
   ["مخطط التشتت", "বিক্ষেপ চিত্র", "散点图", "Nuage de points", "Wykres punktowy", "Gráfico de dispersão", "Diagramă de dispersie", "Diagrama de dispersión", "Serpilme grafiği", "Діаграма розсіювання", "بکھراؤ گراف"]),
 "correlation": k("Correlation", "How two variables are related: positive (both go up together), negative (one goes up as the other goes down) or none.", "taller students tend to have bigger feet: positive correlation", "How two sets of data are related.",
   ["الارتباط", "সহসম্বন্ধ", "相关性", "Corrélation", "Korelacja", "Correlação", "Corelație", "Correlación", "Korelasyon", "Кореляція", "باہمی تعلق"]),
 "trend": k("Trend", "The general pattern in the data, ignoring small ups and downs.", "as temperature rises, ice cream sales tend to rise", "The general pattern in the data.",
   ["اتجاه", "প্রবণতা", "趋势", "Tendance", "Trend", "Tendência", "Tendință", "Tendencia", "Eğilim", "Тенденція", "رجحان"]),
 "line of best fit": k("Line of best fit", "A straight line drawn through the middle of the points, as close to as many points as possible, showing the trend.", "about as many points above the line as below it", "A straight line through the middle of the points.",
   ["خط أفضل توافق", "সর্বোত্তম সঙ্গতির রেখা", "最佳拟合线", "Droite d'ajustement", "Linia najlepszego dopasowania", "Reta de melhor ajuste", "Dreapta de ajustare", "Recta de mejor ajuste", "En uygun doğru", "Лінія найкращого наближення", "بہترین مطابقت کی لکیر"]),
 "interpolation": k("Interpolation", "Estimating a value inside the range of the data, using the line of best fit.", "estimating the shoe size of someone 152 cm tall when the data goes from 140 cm to 170 cm", "Estimating inside the range of the data.",
   ["الاستيفاء", "অন্তর্বেশন", "内插", "Interpolation", "Interpolacja", "Interpolação", "Interpolare", "Interpolación", "Ara değer kestirimi", "Інтерполяція", "درون یابی"]),
 "extrapolation": k("Extrapolation", "Estimating a value outside the range of the data by extending the line. It is less reliable.", "estimating the shoe size of someone 200 cm tall", "Estimating outside the range of the data.",
   ["الاستقراء", "বহির্বেশন", "外推", "Extrapolation", "Ekstrapolacja", "Extrapolação", "Extrapolare", "Extrapolación", "Dış değer kestirimi", "Екстраполяція", "بیرون یابی"]),
 "outlier": k("Outlier", "A value or point that doesn't fit the pattern of the rest of the data.", "one cross far away from all the others", "A point that doesn't fit the pattern.",
   ["قيمة متطرفة", "বহিঃস্থ মান", "异常值", "Valeur aberrante", "Wartość odstająca", "Valor atípico", "Valoare aberantă", "Valor atípico", "Aykırı değer", "Викид", "غیر معمولی قدر"]),
 "median": k("Median", "The middle value when the data is in order.", "3, 3, 5, 7, 9: the median is 5", "The middle value in order.",
   ["الوسيط", "মধ্যমা", "中位数", "Médiane", "Mediana", "Mediana", "Mediana", "Mediana", "Ortanca", "Медіана", "وسطانیہ"]),
 "range": k("Range", "The largest value minus the smallest value. It measures how spread out the data is.", "3, 3, 5, 7, 9: the range is 9 − 3 = 6", "Largest minus smallest: the spread.",
   ["المدى", "পরিসর", "极差", "Étendue", "Rozstęp", "Amplitude", "Amplitudine", "Rango", "Açıklık", "Розмах", "حد"]),
 "causation": k("Causation", "When a change in one variable actually causes the change in the other.", "more exercise causes a faster heart rate", "One variable causes the change in the other.",
   ["السببية", "কার্যকারণ", "因果关系", "Causalité", "Związek przyczynowy", "Causalidade", "Cauzalitate", "Causalidad", "Nedensellik", "Причинність", "سببیت"]),
 "two-way table": k("Two-way table", "A table that sorts data by two things at once, with totals for each row and column.", "boys and girls against walk, bus or car", "A table sorting data by two things at once.",
   ["جدول ذو اتجاهين", "দ্বিমুখী সারণি", "双向表", "Tableau à double entrée", "Tabela dwudzielcza", "Tabela de dupla entrada", "Tabel cu dublă intrare", "Tabla de doble entrada", "İki yönlü tablo", "Таблиця з двома входами", "دو طرفہ جدول"]),
}
