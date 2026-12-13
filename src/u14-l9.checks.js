// U14-L9: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(8, "× π")],
    [N14(7, "Sides")],
    [N14(7, "Radius (cm)")],
    [N14(10, "Boys")],
  ],
  activity: [
    {
      green: [[N14(8, "Cubes")], [N14(2, "Layers")], [N14(16, "Volume (cm³)")]],
      yellow: [[N14(30, "Volume (cm³)")], [N14(48, "Volume (cm³)")], [N14(15, "Volume (cm³)")]],
      red: [[N14(19, "Volume (cm³)")], [N14(5, "Layers")], [N14(20, "Volume (cm³)")]],
    },
    {
      green: [[N14(3, "Cubes")], [N14(12, "Volume (cm³)")], [N14(6, "Cubes")]],
      yellow: [[{ t: "choice", opts: ["cm", "cm²", "cm³"], v: 2, label: "Unit" }], [N14(8, "Cubes")], [N14(4, "Cuboids")]],
      red: [[N14(24, "Volume (cm³)")], [N14(1000, "Cubes")], [N14(8, "Cubes")]],
    },
  ],
  problem: [[N14(24, "(a) Bottom layer"), N14(72, "(b) Cubes"), N14(6, "(c) 2 cm cubes")]],
  exitA: [[], []],
  exitB: [[], []],
};
