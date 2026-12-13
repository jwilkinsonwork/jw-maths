// U14-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const YN14 = (yes, label = "Answer") => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label });
const CHECKS = {
  doNow: [
    [N14(76, "Surface area (cm²)")],
    [N14(10, "Vertices")],
    [N14(70, "Angle (°)")],
    [{ t: "choice", opts: ["⁷⁄₁₂", "²⁄₇", "¹⁄₁₂"], v: 0, label: "Answer" }],
  ],
  activity: [
    {
      green: [[N14(6, "Sides")], [N14(8, "Faces")], [N14(6, "Sides")]],
      yellow: [[N14(5, "Rectangular faces")], [N14(12, "Area (cm²)")], [{ t: "choice", opts: ["Heptagon", "Hexagon", "Octagon", "Nonagon"], v: 0, label: "Shape" }]],
      red: [[N14(16, "Perimeter (cm)")], [N14(24, "Edges")], [N14(12, "Area (cm²)")]],
    },
    {
      green: [[YN14(false, "Prism?")], [N14(6, "Faces")], [YN14(false, "Congruent?")]],
      yellow: [[YN14(true, "Prism?")], [N14(3, "Directions")], [YN14(false, "Prism?")]],
      red: [[N14(15, "Area (cm²)")], [YN14(true, "Prism?")], [N14(15, "Area (cm²)")]],
    },
  ],
  problem: [[N14(12, "(a) Area (cm²)"), N14(12, "(b) Area (cm²)"), N14(5, "(c) Faces")]],
  exitA: [[], []],
  exitB: [[], []],
};
