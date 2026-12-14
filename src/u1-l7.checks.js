// U1-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N7 = (v, label) => ({ t: "num", v, label });
const YN7 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N7(38, "Term 12")],
    [N7(83, "20th term")],
    [N7(25, "Larger share (£)")],
    [N7(1200, "Answer")],
  ],
  activity: [
    {
      green: [[N7(13, "Pattern 4")], [N7(3, "Tiles added")], [N7(19, "Pattern 6")]],
      yellow: [[YN7(false, "Linear?"), N7(15, "Pattern 5")], [YN7(true, "Linear?"), N7(42, "Pattern 10")], [N7(49, "Pattern 7")]],
      red: [[N7(42, "Pattern 6")], [N7(7, "Pattern 1")], [YN7(false, "Could it?")]],
    },
    {
      green: [[N7(3, "Tiles in each arm")], [N7(4, "□n + 1")], [N7(101, "Pattern 25")]],
      yellow: [[N7(4, "Pattern 1"), N7(7, "Pattern 2"), N7(10, "Pattern 3")], [N7(3, "□n"), N7(1, "+ □")], [N7(12, "Pattern")]],
      red: [[N7(80, "Pattern 8"), YN7(false, "Linear?")], [N7(44, "Border"), N7(144, "Altogether")], [N7(55, "Staircase 10")]],
    },
  ],
  problem: [[N7(46, "(a) Slabs"), N7(27, "(b) Beds"), N7(44, "(c) Slabs")]],
  exitA: [[], []],
  exitB: [[], []],
};
