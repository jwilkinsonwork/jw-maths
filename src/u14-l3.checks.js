// U14-L3: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(54, "Area (cm²)")],
    [{ t: "num", v: 21.5, alt: [21.46, 21.4], label: "Area (cm²)" }],
    [N14(7, "Distance (km)")],
    [N14(6, "Answer")],
  ],
  activity: [
    {
      green: [[N14(2, "Height (cm)")], [N14(2, "Faces")], [N14(4, "Edges")]],
      yellow: [[N14(2, "Faces")], [N14(12, "Edges")], [N14(2, "Square faces")]],
      red: [[N14(48, "Total (cm)")], [N14(3, "Height (cm)")], [N14(24, "Area (cm²)")]],
    },
    {
      green: [[N14(6, "Rectangles")], [N14(2, "Height (cm)")], [N14(2, "Rectangles")]],
      yellow: [[N14(2, "Rectangles")], [N14(22, "Squares")], [N14(2, "Height (cm)")]],
      red: [[N14(8, "Width (cm)")], [N14(10, "Length (cm)")], [N14(48, "Squares")]],
    },
  ],
  problem: [[N14(80, "(a) Width (cm)"), N14(76, "(b) Length (cm)"), N14(2000, "(c) Area (cm²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
