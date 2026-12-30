// U3-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC4 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC4 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const SOL4 = (sym, n, label = "x") => [SC4(sym, label), NC4(n, "number")]; // a solution: the symbol, then the number
const CHECKS = {
  doNow: [
    [NC4(3, "Left end"), NC4(9, "Right end")],
    [NC4(9, "Number")],
    [NC4(103, "Term")],
    [NC4(53, "Prime")],
  ],
  activity: [
    {
      green: [[NC4(8, "Number")], SOL4("<", 4), SOL4("≥", 4), SOL4("<", 7), SOL4("≥", 6)],
      yellow: [SOL4(">", 5), SOL4("≤", 5), SOL4("<", 0.5), SOL4("≥", 5), [NC4(4, "How many")]],
      red: [SOL4(">", 0), SOL4("≤", 5), SOL4("≥", -2), [NC4(7, "x")], SOL4("≤", 6, "p")],
    },
    {
      green: [SOL4("≤", 5), SOL4(">", 4), SOL4("<", 5), SOL4("≥", 12), [NC4(5, "Integer")]],
      yellow: [SOL4("≥", 4), SOL4("<", 7), SOL4("≤", 15), SOL4(">", 1.6), SOL4("≥", 4)],
      red: [SOL4("<", 4), SOL4("≥", 7), [NC4(4, "How many")], SOL4(">", -2), SOL4("<", 6)],
    },
  ],
  problem: [[{ t: "choice", opts: ["300 + 15s < 900", "300 + 15s ≤ 900", "300s + 15 ≤ 900", "300 + 15s ≥ 900"], v: 1, label: "(a) Inequality" }, NC4(40, "(b) Students"), NC4(30, "(c) Students")]],
  exitA: [[], []],
  exitB: [[], []],
};
