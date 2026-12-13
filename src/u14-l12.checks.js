// U14-L12: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(72, "Volume (cm³)")],
    [N14(20, "Curved surface: __π (cm²)")],
    [N14(24, "Perimeter (cm)")],
    [N14(15, "Cost (£)")],
  ],
  activity: [
    {
      green: [[N14(16, "Volume (cm³)")], [N14(8, "Squares")], [N14(40, "Surface area (cm²)")]],
      yellow: [[N14(30, "Volume (cm³)"), N14(62, "Surface area (cm²)")], [N14(64, "Volume (cm³)"), N14(96, "Surface area (cm²)")], [{ t: "choice", opts: ["cm²", "cm³"], v: 0, label: "Unit" }]],
      red: [[N14(216, "Volume (cm³)"), N14(216, "Surface area (cm²)")], [N14(125, "Volume (cm³)")], [N14(52, "Surface area (cm²)")]],
    },
    {
      green: [[N14(8, "Volume (cm³)")], [N14(24, "Surface area (cm²)")], [N14(34, "Surface area (cm²)")]],
      yellow: [[N14(42, "Smallest surface area (cm²)")], [N14(18, "Difference (cm²)")], [N14(600, "Surface area (cm²)")]],
      red: [[N14(9, "Times bigger")], [N14(27, "Times bigger")], [N14(16, "Difference (cm²)")]],
    },
  ],
  problem: [[N14(6, "(a) Boxes"), N14(52, "(c) Card (cm²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
