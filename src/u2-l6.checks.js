// U2-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB6 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB6(5, "x")],
    [NB6(12, "□")],
    [NB6(10, "Answer")],
    [NB6(144, "Answer")],
  ],
  activity: [
    {
      green: [[NB6(3, "□")], [NB6(3, "x")], [NB6(6, "x")], [NB6(-4, "x")], [NB6(4, "x")]],
      yellow: [[NB6(3, "x")], [NB6(5, "x")], [NB6(-4, "x")], [NB6(-3, "x")], [NB6(5, "x")]],
      red: [[NB6(3, "x")], [NB6(-1, "x")], [NB6(-5, "x")], [NB6(4, "x")], [NB6(6, "Number")]],
    },
    {
      green: [[NB6(15, "x")], [NB6(20, "x")], [NB6(10, "x")], [NB6(14, "x")], [NB6(2, "□")]],
      yellow: [[NB6(20, "x")], [NB6(18, "x")], [NB6(7, "x")], [NB6(10, "x")], [NB6(24, "x")]],
      red: [[NB6(12, "x")], [NB6(7, "x")], [NB6(8, "x")], [NB6(48, "Number")], [NB6(12, "x")]],
    },
  ],
  problem: [[NB6(60, "(a) □"), NB6(24, "(b) x (£)"), NB6(18, "(c) Each spends (£)")]],
  exitA: [[], []],
  exitB: [[], []],
};
