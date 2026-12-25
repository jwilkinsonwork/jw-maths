// Marking an answer, in Mind the Gap and unit tests, on the server: the page is never sent the answers before it's marked, and what it says
// about right or wrong is never used (J, 25 Dec 2026). The same marking as today's page, src/home.js
// (test/gap_marking.test.js runs both on every question in the bank and on awkward ways of writing an answer).

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
// numbers, fractions (3/8, ³⁄₈) and mixed numbers (1 3/8); a £ or % sign, commas and an = in front are ignored
export function numberOf(v) {
  let s = String(v ?? "").replace(/[⁰-⁹¹²³]/g, (c) => SUP.indexOf(c)).replace(/[₀-₉]/g, (c) => SUB.indexOf(c)).replace(/[⁄∕÷]/g, "/")
    .replace(/[−–]/g, "-").replace(/[,£≈~°%]/g, "").replace(/^\s*=/, "").trim();
  let m = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) return Number(m[4]) ? (m[1] ? -1 : 1) * (Number(m[2]) + m[3] / m[4]) : NaN;
  m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) return Number(m[2]) ? m[1] / m[2] : NaN;
  s = s.replace(/\s/g, "");
  return s && /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
}
const close = (x, y) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-7);

function numberRight(p, v) {
  const x = numberOf(v);
  if (!Number.isFinite(x) || ![...(p.alt || []), p.v].some((y) => close(x, y))) return false;
  return formRight(p, v);
}
function formRight(p, v) {
  if (!p.k) return true; // k: it has to be written this way, such as £4.50 (not 4.5)
  const written = String(v).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^(-?)£/, "$1").replace(/,/g, "").replace(/^(-?)0+(?=\d)/, "$1");
  return written === String(p.k).replace(/,/g, "");
}
// the right number, written another way than the question asked for
export const numberRightButForm = (p, v) => p.t === "num" && !!p.k && !blank(v) && !formRight(p, v) && numberRight({ ...p, k: null }, v);
// any number in these ranges, such as "write a number that rounds to 5"
function exampleRight(p, v) {
  const x = numberOf(v), within = ([a, b]) => x >= a - 1e-9 && x < b - 1e-9;
  if (!Number.isFinite(x) || (p.whole && !Number.isInteger(x))) return false;
  if (p.dp != null && (String(v).split(".")[1] || "").replace(/\s/g, "").length !== p.dp) return false;
  return (p.in || []).some(within) && !(p.out || []).some(within);
}
// "3 : 5", "3:5" or "3 to 5"; an equivalent ratio is right unless the question needs the simplest form, or exactly this one
function ratioRight(p, v) {
  const got = String(v).replace(/[−–]/g, "-").split(/\s*(?::|to|∶)\s*/i).map(numberOf);
  if (got.length !== p.v.length || got.some((x) => !Number.isFinite(x) || x <= 0)) return false;
  if (!got.every((x, i) => close(x, (p.v[i] * got[0]) / p.v[0]))) return false;
  if (p.form === "exact") return got.every((x, i) => close(x, p.v[i]));
  if (p.form !== "simplest") return true;
  const hcf = got.reduce((a, b) => { a = Math.round(a); b = Math.round(b); while (b) [a, b] = [b, a % b]; return a; });
  return got.every(Number.isInteger) && hcf === 1;
}
const blank = (v) => v === undefined || v === null || (typeof v === "string" && !v.trim());
export function partRight(p, v) {
  if (blank(v)) return false;
  if (p.t === "yn" || p.t === "choice") return v === p.v;
  if (typeof v !== "string" && typeof v !== "number") return false;
  return p.t === "num" ? numberRight(p, v) : p.t === "ex" ? exampleRight(p, v) : p.t === "ratio" ? ratioRight(p, v) : false;
}

export const everyPartAnswered = (parts, answers) => Array.isArray(answers) && answers.length === parts.length && !answers.some(blank);
// a question is right when every part is
export const isRight = (parts, answers) => parts.every((p, i) => partRight(p, (answers || [])[i]));

function fraction(v) { // 0.375 reads better as 3/8, when the denominator is small
  if (typeof v !== "number" || Number.isInteger(v)) return String(v);
  for (let d = 2; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return `${n}/${d}`; }
  return String(Number(v.toFixed(6)));
}
// the right answer to one part, in words
export const rightAnswer = (p) => (p.t === "yn" ? (p.v ? "Yes" : "No") : p.t === "choice" ? (p.o || [])[p.v] : p.t === "ex" ? `for example ${p.eg}`
  : p.t === "ratio" ? p.v.join(" : ") : p.k || (/fraction/i.test(p.l || "") ? fraction(p.v) : String(Number(Number(p.v).toFixed(6)))));
