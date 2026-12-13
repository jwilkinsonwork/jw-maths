// U1-L2: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N2 = (v, label) => ({ t: "num", v, label });
const YN2 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const DAY2 = (i, label) => ({ t: "choice", opts: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], v: i, label });
const CHECKS = {
  doNow: [
    [N2(28, "5th term")],
    [N2(21, "Answer")],
    [YN2(true, "Same ratio?")],
    [N2(2516, "Answer")],
  ],
  activity: [
    {
      green: [[N2(3, "Full rows")], [N2(3, "Full rows"), N2(2, "Column")], [N2(50, "Number")]],
      yellow: [[N2(5, "Full rows"), N2(38, "Number")], [N2(8, "Row"), N2(4, "Column")], [N2(33, "Number")]],
      red: [[N2(8, "Columns")], [YN2(false, "Is he right?"), N2(58, "The number")], [N2(100, "End of row 25"), N2(99, "Just before it")]],
    },
    {
      green: [[N2(4, "Row")], [N2(1, "How many back")], [N2(1, "Back"), N2(49, "10th term")]],
      yellow: [[N2(4, "6 × 8 −"), N2(44, "8th term")], [N2(136, "20th term")], [N2(4, "1st"), N2(13, "2nd"), N2(22, "3rd")]],
      red: [[N2(20, "Position")], [YN2(true, "Always the same?")], [N2(12, "Columns"), N2(5, "Column")]],
    },
  ],
  problem: [[N2(25, "(a) Date"), DAY2(1, "(b) Day of the 30th"), DAY2(1, "(c) Day 100")]],
  exitA: [[], []],
  exitB: [[], []],
};
