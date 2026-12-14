// U1-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N5 = (v, label) => ({ t: "num", v, label });
const YN5 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N5(5, "× n"), N5(1, "+")],
    [N5(38, "6th term")],
    [N5(25, "Girls")],
    [N5(204, "Answer")],
  ],
  activity: [
    {
      green: [[N5(22, "1st"), N5(17, "2nd"), N5(12, "3rd")], [N5(5, "Goes down by")], [N5(-3, "Next"), N5(-8, "Then")]],
      yellow: [[N5(7, "5th"), N5(3, "6th"), N5(-1, "7th")], [YN5(false, "Linear?"), N5(32, "Next term")], [N5(36, "2nd"), N5(27, "3rd")]],
      red: [[N5(36, "2nd term"), N5(4, "Last term in the grid")], [N5(44, "3rd term")], [N5(8, "Positive terms")]],
    },
    {
      green: [[N5(4, "Goes down by")], [N5(30, "Zero term")], [N5(-10, "10th term")]],
      yellow: [[N5(55, "□"), N5(5, "− □n")], [N5(25, "25th term")], [N5(7, "1st"), N5(2, "2nd"), N5(-3, "3rd")]],
      red: [[N5(12, "Position"), N5(-4, "Term")], [N5(12, "× n"), N5(8, "+")], [YN5(true, "In the sequence?"), N5(15, "Position")]],
    },
  ],
  problem: [[N5(36, "(a) Battery (%)"), N5(11, "(b) Hours"), N5(4, "(c) Hours")]],
  exitA: [[], []],
  exitB: [[], []],
};
