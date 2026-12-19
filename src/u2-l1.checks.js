// U2-L1: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const NB1 = (v, label) => ({ t: "num", v, label });
const YNB1 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHB1 = (opts, v, label) => ({ t: "choice", opts, v, label });
const CHECKS = {
  doNow: [
    [NB1(25, "4th term")],
    [NB1(34, "□"), NB1(4, "□n")],
    [NB1(45, "%")],
    [NB1(161, "Answer")],
  ],
  activity: [
    {
      green: [[NB1(13, "Answer")], [NB1(12, "Answer")], [NB1(17, "Answer")], [NB1(5, "Answer")], [NB1(18, "Answer")]],
      yellow: [[NB1(23, "Answer")], [NB1(36, "Answer")], [NB1(5, "Answer")], [NB1(22, "Answer")], [NB1(8, "Answer")]],
      red: [[CHB1(["3n + 4", "5n − 8"], 1, "Bigger"), NB1(2, "By")], [NB1(19, "£")], [NB1(31, "cm")], [NB1(1, "Answer")], [NB1(5, "x")]],
    },
    {
      green: [[NB1(15, "Total")], [NB1(5, "x")], [NB1(12, "x")], [NB1(7, "y")], [NB1(7, "k")]],
      yellow: [[NB1(7, "x")], [NB1(10, "m")], [NB1(9, "n")], [NB1(24, "d")], [NB1(7, "My number")]],
      red: [[YNB1(true, "Solution?")], [NB1(10, "x")], [NB1(8, "Sister's age")], [NB1(5, "c")], [YNB1(true, "Every x?")]],
    },
  ],
  problem: [[NB1(18, "(a) Plan A £"), NB1(12, "(a) Plan B £"), NB1(6, "(b) GB"), CHB1(["Plan A", "Plan B"], 0, "(c) Cheaper"), NB1(8, "(c) By £")]],
  exitA: [[], []],
  exitB: [[], []],
};
