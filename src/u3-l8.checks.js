// U3-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC8 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC8 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const SOL8 = (sym, n, label = "x") => [SC8(sym, label), NC8(n, "number")]; // a solution: the symbol, then the number
const CHECKS = {
  doNow: [
    [NC8(16, "Number")],
    SOL8("≥", 7),
    [NC8(73, "Term")],
    [NC8(8, "Missing number")],
  ],
  activity: [
    {
      green: [SOL8("<", 4), SOL8("≥", 3), [NC8(4, "Equation: x ="), SC8(">", "x"), NC8(4, "number")], SOL8(">", 4), SOL8("≤", 5)],
      yellow: [SOL8(">", 4), SOL8("≤", 5), SOL8("≥", 5), SOL8("<", 4), SOL8(">", 6)],
      red: [SOL8("<", 4), SOL8("≤", 8), [NC8(3, "How many")], SOL8("<", 6), SOL8("≤", 3)],
    },
    {
      green: [[SC8("<", "Symbol")], SOL8("<", -4), SOL8("≥", -5), SOL8(">", -6), SOL8("≤", -6)],
      yellow: [SOL8("<", 3), SOL8("≥", -5), SOL8(">", 3), SOL8("≤", 2), SOL8("<", -2)],
      red: [SOL8("≤", 3), SOL8(">", 1), SOL8("<", -2), [NC8(3, "x")], SOL8("≥", -5)],
    },
  ],
  problem: [[{ t: "choice", opts: ["25 − 4t < 5", "25 − 4t > 5", "4t − 25 < 5", "25 − 4t ≤ 5"], v: 0, label: "(a) Inequality" }, SC8(">", "(b) t"), NC8(5, "number"), NC8(6, "(c) Minutes")]],
  exitA: [[], []],
  exitB: [[], []],
};
