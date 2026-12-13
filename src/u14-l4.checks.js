// U14-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(48, "Total (cm)")],
    [{ t: "num", v: 401.1, alt: [401.06, 401.0], label: "Lap (m)" }],
    [N14(250, "Bearing (°)")],
    [N14(8, "Pieces")],
  ],
  activity: [
    {
      green: [[N14(18, "Area (cm²)")], [N14(12, "Area (cm²)")], [N14(72, "Surface area (cm²)")]],
      yellow: [[N14(150, "Surface area (cm²)")], [N14(48, "Surface area (cm²)")], [N14(112, "Surface area (cm²)")]],
      red: [[N14(46, "Surface area (cm²)")], [N14(118, "Card (cm²)")], [N14(16000, "Surface area (cm²)")]],
    },
    {
      green: [[N14(94, "Surface area (cm²)")], [N14(3, "Height (cm)")], [N14(2, "Faces")]],
      yellow: [[N14(4, "Area (cm²)")], [N14(6, "Edge (cm)")], [N14(62, "Surface area (cm²)")]],
      red: [[N14(3, "Height (cm)")], [N14(5, "Longest edge (cm)")], [N14(5, "Longest edge (cm)")]],
    },
  ],
  problem: [[N14(600, "(a) Box A (cm²)"), N14(950, "(b) Box B (cm²)"), N14(450, "(c) Left (cm²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
