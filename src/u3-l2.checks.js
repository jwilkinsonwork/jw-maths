// U3-L2: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC2 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC2 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const PC2 = (opts, v, label) => ({ t: "choice", opts, v, label });
const YN2 = (yes, label = "Satisfies it?") => PC2(["Yes", "No"], yes ? 0 : 1, label);
const SET2 = (sym, n) => [SC2(sym), NC2(n, "number")];
const CHECKS = {
  doNow: [
    [NC2(5, "How many")],
    [NC2(5, "x")],
    [NC2(23, "Number")],
    [NC2(24, "LCM")],
  ],
  activity: [
    {
      green: [[NC2(11, "2x + 1")], [YN2(true)], [YN2(true)], [NC2(5, "3 − x")], [NC2(3, "x")]],
      yellow: [[YN2(false)], [YN2(true)], [NC2(15, "Left side"), NC2(14, "Right side"), YN2(false, "True?")], [NC2(10, "3x + 2y"), YN2(true, "≥ 10?")], [NC2(5, "x")]],
      red: [[NC2(-1, "x", { alt: Array.from({ length: 60 }, (_, i) => -i) })], [YN2(false, "Any value?")], [NC2(4, "How many")], [NC2(8, "y")], SET2(">", 3)],
    },
    {
      green: [SET2(">", 3), [NC2(5, "Boundary")], SET2("≥", 3), SET2("<", 7), [NC2(4, "How many")]],
      yellow: [SET2(">", 4), SET2("≤", 5), SET2("≤", 6), SET2("<", -1), [NC2(5, "How many")]],
      red: [SET2("<", 5), [NC2(6, "x")], [NC2(7, "k")], [NC2(3, "How many")], [NC2(6, "Miles")]],
    },
  ],
  problem: [[PC2(["90 + 35n < 800", "90 + 35n ≤ 800", "90n + 35 ≤ 800", "90 + 35n ≥ 800"], 1, "(a) Inequality"), YN2(false, "(b) Safe with n = 21?"), NC2(20, "(c) Boxes")]],
  exitA: [[], []],
  exitB: [[], []],
};
