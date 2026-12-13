// U13-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14.
const R1Q6 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ6 = (exact, w314, label) => ({ t: "num", v: R1Q6(exact), alt: [Math.round(exact * 100) / 100, R1Q6(w314), Math.round(w314 * 100) / 100], label });
const SQ6 = (th, r, p = Math.PI) => (th / 360) * p * r * r;
const CHECKS = {
  doNow: [
    [NPQ6(16 * Math.PI, 16 * 3.14, "Area (cm²)")],
    [{ t: "num", v: 5, label: "Distance (cm)" }],
    [{ t: "num", v: 45, label: "Angle (°)" }],
    [{ t: "num", v: 15, label: "Answer" }],
  ],
  activity: [
    {
      green: [[{ t: "choice", opts: ["¹⁄₂", "¹⁄₄", "¹⁄₃", "¹⁄₈"], v: 1, label: "Fraction" }], [{ t: "num", v: 100, label: "Whole circle = __π (cm²)" }], [NPQ6(SQ6(90, 10), SQ6(90, 10, 3.14), "Area (cm²)")]],
      yellow: [[NPQ6(SQ6(180, 8), SQ6(180, 8, 3.14), "Area (cm²)")], [NPQ6(SQ6(120, 3), SQ6(120, 3, 3.14), "Area (cm²)")], [{ t: "num", v: 2, label: "Area = __π (cm²)" }]],
      red: [[NPQ6(SQ6(270, 8), SQ6(270, 8, 3.14), "Area (cm²)")], [{ t: "num", v: 8, label: "Area (cm²)" }], [{ t: "num", v: 90, label: "Angle (°)" }]],
    },
    {
      green: [[NPQ6(36 * Math.PI, 36 * 3.14, "Area (cm²)")], [NPQ6(SQ6(100, 6), SQ6(100, 6, 3.14), "Area (cm²)")], [NPQ6(SQ6(260, 6), SQ6(260, 6, 3.14), "Area (cm²)")]],
      yellow: [[NPQ6(SQ6(72, 10), SQ6(72, 10, 3.14), "Area (cm²)")], [NPQ6(SQ6(135, 4), SQ6(135, 4, 3.14), "Area (cm²)")], [NPQ6(SQ6(200, 9), SQ6(200, 9, 3.14), "Area (cm²)")]],
      red: [[{ t: "num", v: 90, label: "Angle (°)" }], [{ t: "num", v: 143, alt: [Math.round((20 / (3.14 * 16)) * 360)], label: "Angle (°)" }], [{ t: "num", v: 60, label: "Area (cm²)" }]],
    },
  ],
  problem: [[{ t: "num", v: 45, label: "(a) Angle (°)" }, NPQ6(SQ6(45, 15), SQ6(45, 15, 3.14), "(b) Area (cm²)"), NPQ6(SQ6(225, 15), SQ6(225, 15, 3.14), "(c) Area (cm²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
