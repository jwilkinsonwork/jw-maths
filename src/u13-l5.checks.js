// U13-L5: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14.
const R1Q5 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ5 = (exact, w314, label) => ({ t: "num", v: R1Q5(exact), alt: [Math.round(exact * 100) / 100, R1Q5(w314), Math.round(w314 * 100) / 100], label });
const PIQ5 = Math.PI;
const CHECKS = {
  doNow: [
    [NPQ5(22 + 3 * PIQ5, 22 + 3 * 3.14, "Perimeter (cm)")],
    [{ t: "num", v: 9, label: "Radius (cm)" }],
    [{ t: "num", v: 60, label: "Angle (°)" }],
    [{ t: "num", v: 7, label: "Answer" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 81, label: "A = __π (cm²)" }], [NPQ5(81 * PIQ5, 81 * 3.14, "Area (cm²)")], [{ t: "num", v: 243, label: "Area (cm²)" }]],
      yellow: [[NPQ5(9 * PIQ5, 9 * 3.14, "Area (cm²)")], [NPQ5(100 * PIQ5, 100 * 3.14, "Area (cm²)")], [{ t: "num", v: 12.25, label: "A = __π (cm²)" }]],
      red: [[NPQ5(Math.sqrt(100 / PIQ5), Math.sqrt(100 / 3.14), "Radius (cm)")], [{ t: "num", v: 16, label: "Diameter (cm)" }], [{ t: "num", v: 4, label: "Times bigger" }]],
    },
    {
      green: [[{ t: "num", v: 36, label: "Big circle = __π (cm²)" }], [{ t: "num", v: 16, label: "Small circle = __π (cm²)" }], [NPQ5(20 * PIQ5, 20 * 3.14, "Area (cm²)")]],
      yellow: [[NPQ5(64 * PIQ5, 64 * 3.14, "Area (cm²)")], [NPQ5(144 - 36 * PIQ5, 144 - 36 * 3.14, "Area (cm²)")], [NPQ5(12.5 * PIQ5, 12.5 * 3.14, "Area (cm²)")]],
      red: [[NPQ5(56 * PIQ5, 56 * 3.14, "Area (cm²)")], [NPQ5(32 * PIQ5, 32 * 3.14, "Area (cm²)")], [{ t: "num", v: 7, label: "Outer radius (cm)" }]],
    },
  ],
  problem: [[{ t: "num", v: 4, label: "(a) A = __π (cm²)" }, NPQ5(20 * PIQ5, 20 * 3.14, "(b) Area (cm²)"), { t: "num", v: 9, label: "(c) Times bigger" }]],
  exitA: [[], []],
  exitB: [[], []],
};
