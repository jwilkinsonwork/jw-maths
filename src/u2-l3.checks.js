// U2-L3: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB3 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB3(20, "□")],
    [NB3(4, "□n"), NB3(3, "+ □")],
    [NB3(35, "%")],
    [NB3(28, "Top brick")],
  ],
  activity: [
    {
      green: [[NB3(18, "□")], [NB3(9, "x")], [NB3(17, "x")], [NB3(9, "x")], [NB3(6, "x")]],
      yellow: [[NB3(9, "x")], [NB3(8, "x")], [NB3(12, "x")], [NB3(9, "x")], [NB3(13, "x")]],
      red: [[NB3(5, "x")], [NB3(8, "x")], [NB3(9, "x")], [NB3(28, "x")], [NB3(-2, "x")]],
    },
    {
      green: [[NB3(4, "□")], [NB3(6, "x")], [NB3(9, "x")], [NB3(8, "x")], [NB3(6, "x")]],
      yellow: [[NB3(8, "x")], [NB3(9, "x")], [NB3(5, "x")], [NB3(4, "x")], [NB3(6, "x"), NB3(13, "Length (cm)")]],
      red: [[NB3(7, "w")], [NB3(8, "x"), NB3(15, "Longest side (cm)")], [NB3(4, "x")], [NB3(5, "x")], [NB3(6, "x"), NB3(50, "Area (cm²)")]],
    },
  ],
  problem: [[NB3(4, "(a) □"), NB3(9, "(b) Width (m)"), NB3(162, "(c) Area (m²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
