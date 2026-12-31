// U3-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC6 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC6 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const SOL6 = (sym, n, label = "x") => [SC6(sym, label), NC6(n, "number")]; // a solution: the symbol, then the number
const CHECKS = {
  doNow: [
    SOL6(">", 6),
    [{ t: "choice", opts: ["Yes", "No"], v: 0, label: "Satisfies it?" }],
    [NC6(37, "Term")],
    [NC6(26, "Answer")],
  ],
  activity: [
    {
      green: [[NC6(9, "Number")], SOL6(">", 4), SOL6("≤", 5), SOL6("<", 3), SOL6("≥", 8)],
      yellow: [SOL6(">", 5), SOL6("≤", 5), SOL6("<", 5), SOL6("≤", 4), SOL6(">", 0.5)],
      red: [SOL6("≥", 3.5), SOL6("<", 5), SOL6("<", 5), [NC6(4, "x")], SOL6("≤", 4)],
    },
    {
      green: [SOL6("≤", 5, "t"), SOL6("<", 6, "m"), SOL6(">", 5), SOL6("<", 5), SOL6(">", 10, "d")],
      yellow: [[NC6(10, "Visits")], SOL6(">", 4), SOL6(">", 6, "m"), SOL6(">", 5), SOL6("<", 5, "n")],
      red: [[NC6(5, "Gigabytes")], SOL6(">", 20), [NC6(11, "Weeks")], SOL6(">", 2), SOL6(">", 3, "d")],
    },
  ],
  problem: [[{ t: "choice", opts: ["5 + 3m < 11 + 2m", "5 + 3m > 11 + 2m", "8m < 13m", "5 + 3m ≤ 11 + 2m"], v: 0, label: "(a) Inequality" }, NC6(6, "(b) A is cheaper below"), NC6(4, "(c) Difference (£)")]],
  exitA: [[], []],
  exitB: [[], []],
};
