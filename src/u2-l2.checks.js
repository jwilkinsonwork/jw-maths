// U2-L2: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB2 = (v, label) => ({ t: "num", v, label });
const YNB2 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHB2 = (opts, v, label) => ({ t: "choice", opts, v, label });
const EIB2 = (v) => CHB2(["Equation", "Identity"], v, "Equation or identity?");
const CHECKS = {
  doNow: [
    [NB2(7, "x")],
    [NB2(62, "20th term")],
    [NB2(37, "%")],
    [NB2(5600, "Answer")],
  ],
  activity: [
    {
      green: [[NB2(14, "Answer")], [NB2(14, "Answer")], [YNB2(true, "True?")], [EIB2(1)], [EIB2(0)]],
      yellow: [[EIB2(1)], [EIB2(0), NB2(5, "x")], [NB2(15, "□")], [NB2(5, "□")], [NB2(3, "□")]],
      red: [[NB2(6, "Left"), NB2(3, "Right"), YNB2(false, "Is Mo right?")], [NB2(8, "□x"), NB2(12, "− □")], [NB2(7, "k")], [NB2(4, "x")], [NB2(5, "k"), NB2(10, "c")]],
    },
    {
      green: [[NB2(5, "x")], [NB2(7, "□")], [NB2(4, "x")], [NB2(12, "□")], [NB2(4, "x")]],
      yellow: [[NB2(5, "x")], [NB2(9, "x")], [NB2(5, "x")], [NB2(5, "x")], [NB2(6, "My number")]],
      red: [[NB2(5, "x")], [NB2(4, "x")], [NB2(6, "x")], [NB2(20, "n")], [CHB2(["Equation", "Identity", "Never true"], 1, "Which?")]],
    },
  ],
  problem: [[NB2(3, "(a) Ben"), NB2(15, "(a) Zara"), NB2(7, "(b) Number"), NB2(33, "(c) Answer")]],
  exitA: [[], []],
  exitB: [[], []],
};
