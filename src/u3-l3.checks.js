// U3-L3: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC3 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC3 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const PC3 = (opts, v, label) => ({ t: "choice", opts, v, label });
const ONE3 = (sym, n, label = "x") => [SC3(sym, label), NC3(n, "number")]; // one boundary: the symbol, then the number
const TWO3 = (lo, hi) => [NC3(lo, "Left end"), NC3(hi, "Right end")]; // a double inequality: the two ends
const CHECKS = {
  doNow: [
    ONE3(">", 5),
    [NC3(45, "x")],
    [NC3(83, "Term")],
    [NC3(60, "Number")],
  ],
  activity: [
    {
      green: [ONE3(">", 7, "x + 4"), ONE3("≤", 4, "x − 2"), TWO3(3, 6), ONE3(">", 5), [NC3(4, "Value")]],
      yellow: [TWO3(3, 8), TWO3(-3, 2), TWO3(5, 9), [NC3(4, "How many")], TWO3(3, 9)],
      red: [[NC3(7, "Width")], [NC3(7, "a"), NC3(14, "b")], [NC3(-1, "y")], TWO3(3, 7), [NC3(5, "k")]],
    },
    {
      green: [TWO3(2, 6), ONE3(">", 12, "3x"), ONE3("≤", 5), TWO3(0, 10), [NC3(8, "Width")]],
      yellow: [TWO3(-12, 8), TWO3(3, 7), TWO3(5, 11), TWO3(0.5, 2), [NC3(8, "Value")]],
      red: [TWO3(-5, 7), [NC3(20, "Width")], [PC3(["2x", "x + 10"], 0, "Wider"), NC3(1, "By")], TWO3(1, 5), [NC3(3, "k")]],
    },
  ],
  problem: [[NC3(59, "(a) Lowest F"), NC3(77, "(a) Highest F"), PC3(["Yes", "No"], 1, "(b) 80 °F safe?"), NC3(18, "(c) Width in °F")]],
  exitA: [[], []],
  exitB: [[], []],
};
