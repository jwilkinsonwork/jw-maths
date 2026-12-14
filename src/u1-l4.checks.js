// U1-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N4 = (v, label) => ({ t: "num", v, label });
const YN4 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N4(51, "10th term")],
    [N4(92, "Answer")],
    [N4(7.5, "Cost (£)")],
    [N4(370, "Answer")],
  ],
  activity: [
    {
      green: [[N4(17, "5th term")], [N4(32, "10th term")], [N4(9, "Position")]],
      yellow: [[N4(2, "1st"), N4(7, "2nd"), N4(12, "3rd")], [N4(325, "40th term")], [YN4(true, "In the sequence?"), N4(21, "Position")]],
      red: [[N4(33, "Position"), N4(203, "Term")], [N4(9, "Position"), N4(47, "Term")], [YN4(true, "Is she right?")]],
    },
    {
      green: [[N4(4, "Difference")], [N4(2, "4n + □")], [N4(102, "25th term")]],
      yellow: [[N4(7, "× n"), N4(2, "+")], [N4(5, "8n −")], [N4(6, "× n"), N4(19, "+"), N4(319, "50th term")]],
      red: [[YN4(false, "Right rule?"), N4(1, "Number added")], [N4(5, "× n"), N4(5, "+")], [N4(11, "Position")]],
    },
  ],
  problem: [[N4(200, "(a) Cost (£)"), N4(5, "(b) Months"), N4(6, "(c) Month")]],
  exitA: [[], []],
  exitB: [[], []],
};
