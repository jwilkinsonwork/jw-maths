// U2-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB7 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB7(5, "x")],
    [NB7(7, "x")],
    [NB7(60, "Answer")],
    [NB7(9, "Answer")],
  ],
  activity: [
    {
      green: [[NB7(50, "x")], [NB7(50, "x")], [NB7(100, "x")], [NB7(25, "x")], [NB7(108, "Angle")]],
      yellow: [[NB7(30, "x")], [NB7(36, "x")], [NB7(25, "x")], [NB7(150, "Angle")], [NB7(36, "Angle")]],
      red: [[NB7(63, "Angle")], [NB7(33, "x")], [NB7(30, "x")], [NB7(132, "Angle")], [NB7(110, "Angle")]],
    },
    {
      green: [[NB7(50, "x")], [NB7(30, "x")], [NB7(30, "x")], [NB7(80, "x")], [NB7(35, "x")]],
      yellow: [[NB7(25, "x")], [NB7(20, "x")], [NB7(135, "Angle")], [NB7(25, "x")], [NB7(84, "Angle")]],
      red: [[NB7(96, "Angle")], [NB7(30, "x")], [NB7(40, "Angle")], [NB7(120, "Angle")], [NB7(70, "Angle")]],
    },
  ],
  problem: [[NB7(195, "(a) □"), NB7(30, "(b) x"), NB7(75, "(c) Angle ACB")]],
  exitA: [[], []],
  exitB: [[], []],
};
