// U3-L1: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC1 = (v, label) => ({ t: "num", v, label });
const SC1 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const PC1 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [
    [NC1(27, "Smallest")],
    [NC1(5, "x")],
    [NC1(19, "Number")],
    [NC1(4, "Sides")],
  ],
  activity: [
    {
      green: [[SC1(">"), NC1(4, "number")], [SC1("≤"), NC1(-3, "number")], [PC1(["Yes", "No"], 1, "In the set?")], [NC1(6, "Integer")], [NC1(3, "How many")]],
      yellow: [[SC1("≥"), NC1(8, "number")], [SC1("≤"), NC1(-1, "number")], [SC1("<"), NC1(9, "number")], [NC1(5, "How many")], [NC1(4, "Integer")]],
      red: [[NC1(5, "Sum")], [NC1(4, "□")], [NC1(3, "How many")], [NC1(6, "How many")], [NC1(3, "How many")]],
    },
    {
      green: [[PC1(["Open", "Filled"], 0, "Circle")], [PC1(["Left", "Right"], 0, "Arrow")], [SC1("≥"), NC1(-2, "number")], [PC1(["−4 ≤ x < 1", "−4 < x < 1", "−4 < x ≤ 1", "−4 ≤ x ≤ 1"], 2, "Inequality")], [NC1(5, "How many")]],
      yellow: [[SC1(">"), NC1(-3, "number")], [SC1("≤"), NC1(2.5, "number")], [PC1(["−1 < x < 4", "−1 ≤ x ≤ 4", "−1 < x ≤ 4", "−1 ≤ x < 4"], 3, "Inequality")], [NC1(6, "End")], [NC1(4, "How many")]],
      red: [[NC1(4, "How many")], [NC1(2, "Number")], [NC1(-3, "Left circle"), NC1(2, "Right circle")], [NC1(2, "k")], [PC1(["Yes", "No"], 1, "(a) Any numbers"), PC1(["Yes", "No"], 0, "(b) Integers only")]],
    },
  ],
  problem: [[PC1(["120 < h ≤ 190", "120 ≤ h ≤ 190", "120 ≤ h < 190", "120 < h < 190"], 2, "(a) Inequality"), PC1(["Yes", "No"], 1, "(b) 190 cm tall?"), NC1(70, "(c) Heights")]],
  exitA: [[], []],
  exitB: [[], []],
};
