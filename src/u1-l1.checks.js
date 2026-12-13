// U1-L1: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N1 = (v, label) => ({ t: "num", v, label });
const YN1 = (yes) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "In it?" });
const CHECKS = {
  doNow: [
    [N1(46, "New amount (£)")],
    [N1(9, "Answer")],
    [N1(16, "Girls")],
    [N1(345, "Tens")],
  ],
  activity: [
    {
      green: [[N1(3, "Top number")], [N1(7, "Difference")], [N1(31, "Number")]],
      yellow: [[N1(9, "Difference")], [N1(29, "Term")], [N1(47, "Number")]],
      red: [[N1(6, "Columns")], [YN1(true)], [N1(68, "Term")]],
    },
    {
      green: [[N1(4, "Times table")], [N1(3, "How many less")], [N1(21, "Number")]],
      yellow: [[N1(7, "Times table"), N1(2, "Shifted down by")], [N1(29, "Term")], [YN1(true)]],
      red: [[N1(77, "Term")], [N1(13, "Smallest number in both")], [N1(1, "Column")]],
    },
  ],
  problem: [[N1(37, "(a) Seat"), N1(11, "(b) Shifted down by"), N1(13, "(c) Row")]],
  exitA: [[], []],
  exitB: [[], []],
};
