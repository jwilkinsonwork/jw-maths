// U14-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const YN14 = (yes, label = "Answer") => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
const CHECKS = {
  doNow: [
    [N14(9, "Faces")],
    [N14(96, "Area (cm²)")],
    [N14(120, "Bearing (°)")],
    [{ t: "choice", opts: ["⁵⁄₁₂", "¹⁄₁₂", "¹⁄₇"], v: 0, label: "Answer" }],
  ],
  activity: [
    {
      green: [[N14(5, "Rectangles")], [N14(2, "Pentagons")], [N14(7, "Faces")]],
      yellow: [[N14(6, "Rectangles")], [N14(4, "Triangles")], [N14(50, "Area (cm²)")]],
      red: [[N14(10, "Rectangles")], [N14(8, "Triangles")], [N14(180, "Area (cm²)")]],
    },
    {
      green: [[YN14(false, "Prism?")], [N14(4, "Faces")], [N14(4, "Vertices")]],
      yellow: [[YN14(true, "Prism?")], [N14(7, "Vertices")], [YN14(false, "Folds?")]],
      red: [[N14(11, "Perimeter (cm)")], [N14(9, "Length (cm)")], [N14(24, "Perimeter (cm)")]],
    },
  ],
  problem: [[N14(10, "(a) Side (m²)"), N14(12, "(b) Floor (m²)"), N14(3, "(c) End (m²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
