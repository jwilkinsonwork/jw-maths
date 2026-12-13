// U1-L3: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N3 = (v, label) => ({ t: "num", v, label });
const YN3 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N3(37, "Number")],
    [N3(72, "Answer")],
    [N3(20, "Missing number")],
    [N3(3.47, "Number")],
  ],
  activity: [
    {
      green: [[N3(4, "Difference")], [YN3(true, "Linear?")], [N3(21, "5th term"), N3(25, "6th term")]],
      yellow: [[YN3(false, "Linear?"), N3(29, "Next term")], [N3(6, "Difference"), N3(23, "4th term")], [N3(13, "2nd term"), N3(25, "4th term")]],
      red: [[N3(6, "1st term")], [YN3(true, "Part of a column?"), N3(7, "Row of 20")], [N3(6, "Difference")]],
    },
    {
      green: [[N3(5, "Jumps")], [N3(5, "Jumps"), N3(32, "6th term")], [N3(102, "20th term")]],
      yellow: [[N3(12, "First term"), N3(8, "× (n − 1)")], [N3(199, "30th term")], [N3(19, "Position")]],
      red: [[N3(30, "1st term"), N3(921, "100th term")], [YN3(false, "In the sequence?")], [YN3(true, "Always the same?")]],
    },
  ],
  problem: [[N3(134, "(a) Height (cm)"), N3(224, "(b) 25 chairs (cm)"), N3(20, "(c) Most chairs")]],
  exitA: [[], []],
  exitB: [[], []],
};
