// U14-L2: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const YN14 = (yes) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: "Will it fold?" });
const CHECKS = {
  doNow: [
    [N14(9, "Edges")],
    [{ t: "num", v: 28.3, alt: [28.27, 28.26], label: "Area (cm²)" }],
    [N14(135, "Bearing (°)")],
    [N14(12, "Quarters")],
  ],
  activity: [
    {
      green: [[YN14(true)], [YN14(false)], [YN14(true)]],
      yellow: [[N14(6, "Squares")], [N14(9, "Area (cm²)")], [YN14(false)]],
      red: [[N14(96, "Area (cm²)")], [YN14(false)], [N14(5, "Edge (cm)")]],
    },
    {
      green: [[{ t: "choice", opts: ["E", "C", "F", "B"], v: 0, label: "Face" }], [{ t: "choice", opts: ["D", "A", "C", "F"], v: 0, label: "Face" }], [N14(4, "Faces")]],
      yellow: [[N14(5, "Number")], [N14(3, "Faces")], [{ t: "choice", opts: ["The 4th", "The 1st", "The 3rd"], v: 0, label: "Square" }]],
      red: [[N14(7, "Pairs")], [N14(14, "Edges")], [N14(4, "Number")]],
    },
  ],
  problem: [[N14(6, "(a) P"), N14(5, "(b) Q"), N14(4, "(c) R")]],
  exitA: [[], []],
  exitB: [[], []],
};
