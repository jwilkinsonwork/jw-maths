// U14-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const PI14 = (k, label) => ({ t: "num", v: Math.round(k * Math.PI * 10 + 1e-9) / 10, alt: [Math.round(k * Math.PI * 100 + 1e-9) / 100, Math.round(k * 3.14 * 10 + 1e-9) / 10, Math.round(k * 3.14 * 100 + 1e-9) / 100], label });
const CHECKS = {
  doNow: [
    [N14(90, "Surface area (cm²)")],
    [N14(150, "Surface area (cm²)")],
    [{ t: "choice", opts: ["A circle", "A straight line", "A square"], v: 0, label: "Shape" }],
    [N14(3, "Answer")],
  ],
  activity: [
    {
      green: [[N14(2, "Circles")], [N14(6, "Width (cm)")], [PI14(4, "Length (cm)")]],
      yellow: [[{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Prism?" }], [PI14(10, "Length (cm)")], [PI14(25, "Area (cm²)")]],
      red: [[PI14(70, "Area (cm²)")], [N14(5, "Radius (cm)")], [PI14(88, "Area (cm²)")]],
    },
    {
      green: [[PI14(16, "Area (cm²)")], [PI14(80, "Area (cm²)")], [PI14(112, "Surface area (cm²)")]],
      yellow: [[N14(48, "× π")], [PI14(192, "Surface area (cm²)")], [PI14(90, "Surface area (cm²)")]],
      red: [[PI14(96, "Surface area (cm²)")], [N14(17, "Height (cm)")], [PI14(1200, "Area (cm²)")]],
    },
  ],
  problem: [[PI14(88, "(a) Label (cm²)"), PI14(120, "(b) Metal (cm²)"), N14(26, "(c) Tins")]],
  exitA: [[], []],
  exitB: [[], []],
};
