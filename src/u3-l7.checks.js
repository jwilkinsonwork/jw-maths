// U3-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NC7 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const SC7 = (sym, label = "x") => ({ t: "choice", opts: ["<", "≤", ">", "≥"], v: ["<", "≤", ">", "≥"].indexOf(sym), label });
const SOL7 = (sym, n, label = "x") => [SC7(sym, label), NC7(n, "number")]; // a solution: the symbol, then the number
const ASN7 = (ans) => [{ t: "choice", opts: ["Always", "Sometimes", "Never"], v: ["Always", "Sometimes", "Never"].indexOf(ans), label: "Answer" }];
const ROPE7 = (label) => ({ t: "choice", opts: ["Rope A", "Rope B", "Can't tell"], v: 0, label });
const CHECKS = {
  doNow: [
    SOL7(">", 4),
    [NC7(6, "Left end"), NC7(9, "Right end")],
    [NC7(94, "Term")],
    [NC7(80, "Answer")],
  ],
  activity: [
    {
      green: [[SC7(">", "x + 3"), NC7(10, "number")], [SC7(">", "Symbol")], [SC7("<", "Symbol")], [SC7("≥", "Symbol")], SOL7("<", 7)],
      yellow: [SOL7(">", 4), [NC7(17, "Number")], [NC7(24, "Number")], [NC7(15, "Number")], [NC7(10, "Number")]],
      red: [[NC7(22, "Number")], [NC7(22, "Number")], [NC7(8, "Number")], [NC7(8, "Number")], [NC7(16, "Number")]],
    },
    {
      green: [ASN7("Always"), ASN7("Always"), ASN7("Always"), ASN7("Never"), ASN7("Always")],
      yellow: [ASN7("Sometimes"), ASN7("Always"), ASN7("Never"), ASN7("Sometimes"), ASN7("Always")],
      red: [ASN7("Sometimes"), ASN7("Never"), ASN7("Always"), ASN7("Always"), ASN7("Sometimes")],
    },
  ],
  problem: [[ROPE7("(a) Longer now"), ROPE7("(b) Longer"), { t: "choice", opts: ["Always", "Sometimes", "Never"], v: 1, label: "(c) A still longer" }]],
  exitA: [[], []],
  exitB: [[], []],
};
