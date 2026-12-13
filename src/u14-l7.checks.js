// U14-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(6, "Rectangles")],
    [N14(40, "Total (cm)")],
    [N14(90, "Angle (°)")],
    [{ t: "choice", opts: ["2 ¹⁄₆", "1 ³⁄₅", "2 ¹⁄₅"], v: 0, label: "Answer" }],
  ],
  activity: [
    {
      green: [[N14(12, "Area (cm²)")], [N14(80, "Area (cm²)")], [N14(204, "Surface area (cm²)")]],
      yellow: [[N14(150, "Surface area (cm²)")], [N14(24, "Area (cm²)")], [N14(168, "Surface area (cm²)")]],
      red: [[N14(344, "Surface area (cm²)")], [N14(211.2, "Surface area (cm²)")], [N14(12, "Perimeter (cm)")]],
    },
    {
      green: [[N14(20, "Perimeter (cm)")], [N14(100, "Area (cm²)")], [N14(140, "Surface area (cm²)")]],
      yellow: [[N14(120, "Area (cm²)")], [N14(90, "Surface area (cm²)")], [N14(323.2, "Surface area (cm²)")]],
      red: [[N14(10, "Length (cm)")], [N14(7, "Area (cm²)")], [N14(90, "Surface area (cm²)")]],
    },
  ],
  problem: [[N14(0.3, "(a) End (m²)"), N14(2.6, "(b) Slope (m²)"), N14(4.2, "(c) Painted (m²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
