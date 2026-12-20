// U2-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB5 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB5(24, "Ana")],
    [NB5(7, "Answer")],
    [NB5(9, "Answer")],
    [NB5(9, "Factors")],
  ],
  activity: [
    {
      green: [[NB5(3, "□")], [NB5(3, "x")], [NB5(3, "□")], [NB5(4, "x")], [NB5(3, "x")]],
      yellow: [[NB5(6, "x")], [NB5(5, "x")], [NB5(7, "x")], [NB5(6, "x")], [NB5(5, "x")]],
      red: [[NB5(4, "x")], [NB5(5, "x")], [NB5(4, "x")], [NB5(-3, "x")], [NB5(4, "x"), NB5(17, "Value")]],
    },
    {
      green: [[NB5(4, "x")], [NB5(5, "x")], [NB5(6, "x")], [NB5(3, "x")], [NB5(12, "cm")]],
      yellow: [[NB5(5, "x")], [NB5(4, "x"), NB5(17, "Side (cm)")], [NB5(3, "x")], [NB5(2, "x")], [NB5(8, "x")]],
      red: [[NB5(26, "Perimeter (cm)")], [NB5(4, "x")], [NB5(16, "x")], [NB5(7, "x")], [NB5(84, "Perimeter (cm)")]],
    },
  ],
  problem: [[NB5(24, "(a) □"), NB5(9, "(b) x"), NB5(60, "(c) Fence (metres)")]],
  exitA: [[], []],
  exitB: [[], []],
};
