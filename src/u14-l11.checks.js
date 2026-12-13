// U14-L11: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const PI14 = (k, label) => ({ t: "num", v: Math.round(k * Math.PI * 10 + 1e-9) / 10, alt: [Math.round(k * Math.PI * 100 + 1e-9) / 100, Math.round(k * 3.14 * 10 + 1e-9) / 10, Math.round(k * 3.14 * 100 + 1e-9) / 100], label });
const CHECKS = {
  doNow: [
    [N14(120, "Volume (cm³)")],
    [N14(54, "Surface area (cm²)")],
    [N14(10, "Circumference: __π (cm)")],
    [N14(2, "First number"), N14(3, "Second number")],
  ],
  activity: [
    {
      green: [[N14(12, "Area (cm²)")], [N14(5, "Slices")], [N14(60, "Volume (cm³)")]],
      yellow: [[N14(126, "Volume (cm³)")], [N14(90, "Volume (cm³)")], [N14(63, "Volume (cm³)")]],
      red: [[N14(12, "Area (cm²)")], [N14(60, "Increase (cm³)")], [N14(240, "Volume (cm³)")]],
    },
    {
      green: [[N14(20, "Area (cm²)")], [N14(7, "Length (cm)")], [N14(10, "Length (cm)")]],
      yellow: [[PI14(80, "Volume (cm³)")], [N14(7.5, "Length (cm)")], [N14(90, "Volume: __π (cm³)")]],
      red: [[N14(6, "Height (cm)")], [N14(8, "Length (cm)")], [N14(5, "Side (cm)")]],
    },
  ],
  problem: [[N14(600, "(a) Area (cm²)"), N14(120000, "(b) Volume (cm³)"), N14(400, "(c) Length (cm)")]],
  exitA: [[], []],
  exitB: [[], []],
};
