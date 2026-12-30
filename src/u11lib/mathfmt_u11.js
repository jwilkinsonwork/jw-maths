// Finds the maths in a line of text: pieces() splits a string into [{text, math}] runs. Every lesson uses this one
// version (30 Dec 2026), and so do the student and staff sites. Lesson pages draw each maths run with KaTeX (toTex in
// src/shared/totex.js); mathSpanRuns/mathify are for slides made in other formats, where maths is set in STIX Two Text.
const MATHFONT = "STIX Two Text";
const VARS = new Set("xymchtdvkwnsr");
const OPS = "=+−×÷<>≤≥≠";
const FRAC = { "½": "12", "⅓": "13", "⅔": "23", "¼": "14", "¾": "34", "⅕": "15", "⅖": "25", "⅗": "35", "⅘": "45", "⅙": "16", "⅚": "56", "⅛": "18" };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
const isLetter = (c) => !!c && /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u.test(c); // so "precisión" and "sınır" are words; y in "y轴" is still a variable
const isQuote = (c) => c === "'" || c === "’";

// does the string use s as a variable somewhere ("a staircase has s steps")? Then "360s" is algebra, not a plural.
const usesS = (str) => [...str].some((c, k) => c === "s" && !isLetter(str[k - 1]) && !/[0-9'’]/.test(str[k - 1] || "") && !isLetter(str[k + 1]) && !isQuote(str[k + 1]) && !(str[k + 1] === "." && isLetter(str[k + 2])));
function classify(str) {
  const cls = [], sVar = usesS(str);
  for (let i = 0; i < str.length; i++) {
    const ch = str[i], prev = str[i - 1], next = str[i + 1];
    const alone = !isLetter(prev) && !isQuote(prev) && !isLetter(next) && !isQuote(next);
    // abbreviations such as "d.p.", "s.f." and "e.g." are words, not variables
    if (next === "." && isLetter(str[i + 2]) && !isLetter(prev)) { cls.push("T"); continue; }
    // a plural after a number ("10s", "1000s", "Year 7s") is a word; "2s + 3" is still algebra
    if (ch === "s" && !sVar && /[0-9]/.test(prev || "") && !isLetter(next) && !(next && SUP.includes(next)) && !/^\s*[=+−\-×÷<>≤≥≠]/.test(str.slice(i + 1))) { cls.push("T"); continue; }
    // a power on a unit word ("15 m²", "cm³") stays with the word
    if (SUP.includes(ch) && isLetter(prev) && cls[i - 1] === "T") { cls.push("T"); continue; }
    // "(c)" as a question label (after a space or at the start, followed by a space or the end) is text, not the variable c
    if (prev === "(" && next === ")" && /[a-z]/.test(ch) && (i < 2 || /\s/.test(str[i - 2])) && (i + 2 >= str.length || /[\s.,:;?]/.test(str[i + 2]))) { cls.push("T"); continue; }
    // units such as m/s and km/h are words, not algebra
    if (/[A-Za-z\/]/.test(ch)) { let a = i, b = i; while (a > 0 && /[A-Za-z\/]/.test(str[a - 1])) a--; while (b < str.length - 1 && /[A-Za-z\/]/.test(str[b + 1])) b++; if (/^(m\/s|km\/h|cm\/s|m\/min|km\/min|mm\/s|m\/h)$/.test(str.slice(a, b + 1))) { cls.push("T"); continue; } }
    // a unit letter after a number and a space ("12 m", "60 s = 1 min", "2 h") is a word, not a variable (algebra writes 2s, not 2 s)
    if (alone && "msh".includes(ch) && /\d\s$/.test(str.slice(Math.max(0, i - 8), i))) { cls.push("T"); continue; }
    if (alone && VARS.has(ch)) { cls.push("V"); continue; }
    // "mx" in y = mx + c: both letters are variables
    if (ch === "m" && next === "x" && !isLetter(prev) && !isLetter(str[i + 2])) { cls.push("V"); continue; }
    if (ch === "x" && prev === "m" && !isLetter(str[i - 2]) && !isLetter(next)) { cls.push("V"); continue; }
    if (alone && /[A-Z]/.test(ch) && /^\s*=/.test(str.slice(i + 1))) { cls.push("V"); continue; }
    if (/[0-9]/.test(ch) || OPS.includes(ch) || FRAC[ch] || SUP.includes(ch) || SUB.includes(ch) || "⁄()°,".includes(ch)) { cls.push("M"); continue; }
    if ((ch === "." || ch === "/") && /[0-9]/.test(prev || "") && /[0-9]/.test(next || "")) { cls.push("M"); continue; }
    if (ch === " ") { cls.push("S"); continue; }
    cls.push("T");
  }
  return cls;
}

function qualifies(span) {
  if ([...span].some((c) => OPS.includes(c) || FRAC[c] || SUP.includes(c) || SUB.includes(c))) return true;
  if (/\([^()]*\d[^()]*,[^()]*\d[^()]*\)/.test(span)) return true;
  return false;
}

// Split a string into [{text, math}] pieces.
function pieces(str) {
  const cls = classify(str);
  const out = [];
  let i = 0;
  while (i < str.length) {
    if (cls[i] === "M" || cls[i] === "V") {
      let j = i;
      while (j < str.length && cls[j] !== "T") j++;
      // trim trailing spaces and sentence punctuation / unbalanced brackets
      let end = j;
      const trim = () => {
        let changed = true;
        while (changed && end > i) {
          changed = false;
          const c = str[end - 1], seg = str.slice(i, end);
          const opens = (seg.match(/\(/g) || []).length, closes = (seg.match(/\)/g) || []).length;
          if (c === " " || c === "," || c === ".") { end--; changed = true; }
          else if (c === ")" && closes > opens) { end--; changed = true; }
          else if (c === "(") { end--; changed = true; }
        }
      };
      trim();
      let start = i;
      const lead = str.slice(start, end);
      // drop an unbalanced leading "("
      if (lead[0] === "(" && (lead.match(/\(/g) || []).length > (lead.match(/\)/g) || []).length) start++;
      const span = str.slice(start, end);
      const hasVar = cls.slice(start, end).includes("V");
      if (span && (hasVar || qualifies(span) || /^−\d/.test(span))) {
        if (start > i) out.push({ text: str.slice(i, start), math: false });
        out.push({ text: span, math: true });
        if (end < j) out.push({ text: str.slice(end, j), math: false });
      } else out.push({ text: str.slice(i, j), math: false });
      i = j;
    } else {
      let j = i;
      while (j < str.length && cls[j] !== "M" && cls[j] !== "V") j++;
      out.push({ text: str.slice(i, j), math: false });
      i = j;
    }
  }
  // merge neighbours of the same kind
  const merged = [];
  for (const p of out) {
    const last = merged[merged.length - 1];
    if (last && last.math === p.math && !p.math) last.text += p.text; else merged.push(p);
  }
  return merged;
}

// Turn one maths span into styled runs.
// Keep an expression on one line: spaces inside it become non-breaking, except after a comma that
// separates two expressions (outside brackets).
function glue(span) {
  let depth = 0, out = "";
  for (let i = 0; i < span.length; i++) {
    const ch = span[i];
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    out += ch === " " && !(span[i - 1] === "," && depth <= 0) ? "\u00A0" : ch;
  }
  return out;
}

function mathSpanRuns(span, base, boxSize) {
  span = glue(span);
  const fs = base.fontSize || boxSize;
  const big = fs ? { fontSize: Math.round(fs * 1.35) } : {};
  const cls = classify(span);
  const runs = [];
  const push = (text, extra) => runs.push({ text, options: Object.assign({}, base, { fontFace: MATHFONT }, extra || {}) });
  let buf = "";
  const flush = () => { if (buf) { push(buf); buf = ""; } };
  for (let i = 0; i < span.length; i++) {
    const ch = span[i];
    if (cls[i] === "V") { flush(); push(ch, { italic: true }); continue; }
    if (FRAC[ch]) { flush(); push(FRAC[ch][0], Object.assign({ superscript: true }, big)); push("⁄", big); push(FRAC[ch][1], Object.assign({ subscript: true }, big)); continue; }
    if (SUP.includes(ch)) {
      let j = i, num = "";
      while (j < span.length && SUP.includes(span[j])) num += SUP.indexOf(span[j++]);
      if (span[j] === "⁄") {
        let k = j + 1, den = "";
        while (k < span.length && SUB.includes(span[k])) den += SUB.indexOf(span[k++]);
        flush(); push(num, Object.assign({ superscript: true }, big)); push("⁄", big); push(den, Object.assign({ subscript: true }, big));
        i = k - 1; continue;
      }
      flush(); push(num, { superscript: true }); i = j - 1; continue;
    }
    buf += ch;
  }
  flush();
  return runs;
}

// Convert a string or run array into run array with maths styled. Returns null if nothing changed.
function mathify(text, baseOpts) {
  const src = typeof text === "string" ? [{ text, options: {} }] : text;
  let changed = false;
  const out = [];
  src.forEach((run) => {
    const t = run.text == null ? "" : String(run.text);
    const o = run.options || {};
    if (o.fontFace || o.noMath || !t) { out.push(run); return; }
    const ps = pieces(t);
    if (!ps.some((p) => p.math)) { out.push(run); return; }
    changed = true;
    const sub = [];
    ps.forEach((p) => {
      if (p.math) sub.push(...mathSpanRuns(p.text, o, (baseOpts || {}).fontSize));
      else sub.push({ text: p.text, options: Object.assign({}, o) });
    });
    // paragraph-level options: bullet on the first piece, breakLine on the last
    sub.forEach((r, k) => {
      if (k > 0) delete r.options.bullet;
      if (k < sub.length - 1) delete r.options.breakLine;
    });
    out.push(...sub);
  });
  return changed ? out : null;
}

module.exports = { mathify, pieces, MATHFONT };
