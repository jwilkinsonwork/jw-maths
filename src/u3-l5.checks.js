// U3-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC5 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC5 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const SOL5 = (sym, n, label = "x") => [SC5(sym, label), NC5(n, "number")]; // a solution: the symbol, then the number
const ENDS5 = (lo, hi) => [NC5(lo, "Left end"), NC5(hi, "Right end")];
const CHECKS = {
  doNow: [
    SOL5("≥", 5),
    [NC5(5, "How many")],
    [NC5(13, "Term")],
    [NC5(14, "Answer")],
  ],
  activity: [
    {
      green: [[{ t: "choice", opts: ["2x + 10", "x + 5", "5x", "2x + 5"], v: 0, label: "Perimeter" }], SOL5(">", 8), SOL5("≤", 9), SOL5("≥", 7), SOL5("<", 6)],
      yellow: [SOL5("<", 6), SOL5("≥", 6), SOL5(">", 6), [NC5(7, "Largest x")], SOL5("<", 6)],
      red: [[NC5(10, "Width")], SOL5(">", 6), SOL5("≤", 6), SOL5("<", 6), [NC5(10, "x")]],
    },
    {
      green: [[{ t: "choice", opts: ["180 − 3x", "180 − 2x", "3x − 180", "90 − 3x"], v: 0, label: "Third angle" }], SOL5("<", 30), [NC5(51, "x")], SOL5("≤", 60, "y"), SOL5("<", 80, "y")],
      yellow: [SOL5("<", 30), [NC5(29, "x")], SOL5("<", 55), SOL5(">", 45), SOL5("≤", 30)],
      red: [ENDS5(22.5, 30), [NC5(41, "x")], SOL5("<", 20), ENDS5(0, 50), SOL5("<", 52)],
    },
  ],
  problem: [[{ t: "choice", opts: ["4w + 8 ≤ 40", "4w + 8 < 40", "2w + 4 ≤ 40", "4w + 8 ≥ 40"], v: 0, label: "(a) Inequality" }, NC5(8, "(b) Width"), NC5(96, "(c) Area")]],
  exitA: [[], []],
  exitB: [[], []],
};
