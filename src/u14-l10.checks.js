// U14-L10: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [N14(27, "Cubes")],
    [N14(5, "Faces")],
    [N14(12, "Diameter (cm)")],
    [N14(12, "Eggs")],
  ],
  activity: [
    {
      green: [[N14(24, "Cubes")], [N14(3, "Layers")], [N14(72, "Volume (cm³)")]],
      yellow: [[N14(180, "Volume (cm³)")], [N14(216, "Volume (cm³)")], [N14(60, "Volume (cm³)")]],
      red: [[N14(240, "New volume (cm³)")], [N14(8, "Times bigger")], [N14(16, "Difference (cm³)")]],
    },
    {
      green: [[N14(40, "Product")], [N14(3, "h (cm)")], [N14(120, "Answer")]],
      yellow: [[N14(4, "Height (cm)")], [N14(5, "Edge (cm)")], [N14(120000, "Volume (cm³)")]],
      red: [[N14(108, "Volume (cm³)")], [N14(72, "Litres")], [N14(6, "Side (cm)")]],
    },
  ],
  problem: [[N14(96000, "(a) Tank (cm³)"), N14(60000, "(b) Water (cm³)"), N14(36, "(c) Litres")]],
  exitA: [[], []],
  exitB: [[], []],
};
