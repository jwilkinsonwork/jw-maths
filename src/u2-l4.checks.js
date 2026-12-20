// U2-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB4 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [NB4(6, "x")],
    [NB4(10, "Term number")],
    [NB4(21, "Answer")],
    [NB4(400, "Answer")],
  ],
  activity: [
    {
      green: [[NB4(3, "□")], [NB4(11, "x")], [NB4(6, "□")], [NB4(3, "x bars")], [NB4(4, "□")]],
      yellow: [[NB4(16, "Fay")], [NB4(9, "Hana")], [NB4(23, "Jay")], [NB4(14, "Lou")], [NB4(11, "Ned")]],
      red: [[NB4(20, "Oli")], [NB4(45, "Longer piece (cm)")], [NB4(20, "Sam (£)")], [NB4(9, "Vic")], [NB4(32, "Larger")]],
    },
    {
      green: [[NB4(12, "x")], [NB4(24, "Vic")], [NB4(20, "Xia")], [NB4(30, "Wil")], [NB4(7, "Zed")]],
      yellow: [[NB4(39, "Amy")], [NB4(27, "Cy")], [NB4(30, "Ed")], [NB4(32, "Gail")], [NB4(45, "Isa (£)")]],
      red: [[NB4(42, "Mia")], [NB4(40, "Third piece (metres)")], [NB4(3, "Ola")], [NB4(45, "Difference")], [NB4(24, "Ros")]],
    },
  ],
  problem: [[NB4(4, "(a) □"), NB4(30, "(b) Uma (£)"), NB4(60, "(c) Tara (£)")]],
  exitA: [[], []],
  exitB: [[], []],
};
