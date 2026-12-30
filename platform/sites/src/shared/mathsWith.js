// What tex() in src/lesson.html does with a line of text: find the maths (pieces), turn it into what KaTeX draws (toTex), and
// draw it. test/maths.test.js runs both on the same questions and checks they come out the same. Without toTex or KaTeX, the
// maths is shown as it was typed, in the plain maths font.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const mathsWith = ({ pieces, toTex, katex }) => (text) => pieces(String(text ?? "")).map((p) => {
  if (!p.math) return esc(p.text);
  if (toTex && katex) {
    try { return katex.renderToString(toTex(p.text).replace(/(\d),(?=\d{3}(?!\d))/g, "$1{,}"), { throwOnError: false }); } catch { /* shown as typed */ }
  }
  return `<span class="ds-maths">${esc(p.text)}</span>`;
}).join("");
