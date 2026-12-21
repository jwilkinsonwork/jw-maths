// U2-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB8 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB8(40, "x")],
    [NB8(11, "x")],
    [NB8(92, "Answer")],
    [NB8(6, "Answer")],
  ],
  activity: [
    {
      green: [[NB8(7, "Number")], [NB8(8, "Number")], [NB8(8, "x")], [NB8(20, "Number")], [NB8(4, "x")]],
      yellow: [[NB8(15, "Number")], [NB8(42, "Age")], [NB8(25, "Number")], [NB8(10, "x")], [NB8(14, "Number")]],
      red: [[NB8(24, "Number")], [NB8(10, "Age")], [NB8(7, "Number")], [NB8(32, "Sweets")], [NB8(19, "Number")]],
    },
    {
      green: [[NB8(5, "m")], [NB8(6, "Days")], [NB8(6, "Hours")], [NB8(3, "Number")], [NB8(5, "x")]],
      yellow: [[NB8(22, "Cost (£)")], [NB8(4, "Weeks")], [NB8(8, "x")], [NB8(10, "Number")], [NB8(12, "Months")]],
      red: [[NB8(6, "Age")], [NB8(104, "Litres")], [NB8(7, "Side")], [NB8(7, "Number")], [NB8(9, "Tickets")]],
    },
  ],
  problem: [[NB8(8, "(a) □"), NB8(60, "(b) n"), NB8(45, "(c) Cheaper by (£)")]],
  exitA: [[], []],
  exitB: [[], []],
};
