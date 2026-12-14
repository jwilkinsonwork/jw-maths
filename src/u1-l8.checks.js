// U1-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N8 = (v, label) => ({ t: "num", v, label });
const YN8 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N8(25, "Pattern 12")],
    [N8(3, "□n"), N8(2, "+ □")],
    [N8(24, "Smaller share")],
    [N8(630, "Answer")],
  ],
  activity: [
    {
      green: [[N8(3, "Add")], [N8(16, "5th"), N8(19, "6th")], [N8(25, "8th term")]],
      yellow: [[N8(14, "2nd"), N8(28, "3rd"), N8(56, "4th")], [N8(8, "Term"), N8(-5, "Value")], [N8(5, "2nd"), N8(9, "3rd"), N8(17, "4th")]],
      red: [[N8(7, "Term"), N8(1458, "Value")], [N8(9, "Starting number")], [N8(7, "Term")]],
    },
    {
      green: [[N8(13, "Next term")], [N8(21, "8th"), N8(34, "9th")], [YN8(false, "Linear?")]],
      yellow: [[N8(3, "Multiply by")], [N8(31, "6th"), N8(50, "7th")], [N8(253, "50th term")]],
      red: [[N8(400, "Term 20")], [N8(10, "2nd"), N8(13, "3rd")], [N8(6, "Term")]],
    },
  ],
  problem: [[N8(1600, "(a) Bacteria"), N8(8, "(b) Hours"), N8(7, "(c) Hours")]],
  exitA: [[], []],
  exitB: [[], []],
};
