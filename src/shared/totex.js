// toTex: turns a piece of maths found by MF.pieces (src/u11lib/mathfmt_u11.js) into the text KaTeX draws.
// One copy for everything: src/build.py inlines it into every lesson page (dropping "export"),
// and the student and staff sites import it. Change it here only (30 Dec 2026).
export const FR = { "½": "12", "⅓": "13", "⅔": "23", "¼": "14", "¾": "34", "⅕": "15", "⅖": "25", "⅗": "35", "⅘": "45", "⅙": "16", "⅚": "56", "⅛": "18" };
export const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
export function toTex(span) {
  let s = span.replace(/ /g, " ");
  s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)/g, (m, a, b) => `\\tfrac{${[...a].map((c) => SUP.indexOf(c)).join("")}}{${[...b].map((c) => SUB.indexOf(c)).join("")}}`);
  s = s.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛]/g, (c) => `\\tfrac{${FR[c][0]}}{${FR[c][1]}}`);
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^{${[...m].map((c) => SUP.indexOf(c)).join("")}}`);
  s = s.replace(/−/g, "-").replace(/×/g, "\\times ").replace(/÷/g, "\\div ").replace(/≠/g, "\\neq ").replace(/≤/g, "\\le ").replace(/≥/g, "\\ge ").replace(/°/g, "^{\\circ}");
  s = s.replace(/(\d),(?=\d{3}(?!\d))/g, "$1{,}");  // 72,000 keeps its comma tight
  return s;
}
