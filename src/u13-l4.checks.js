// U13-L4: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14.
const R1Q4 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ4 = (exact, w314, label) => ({ t: "num", v: R1Q4(exact), alt: [Math.round(exact * 100) / 100, R1Q4(w314), Math.round(w314 * 100) / 100], label });
const PIQ4 = Math.PI;
const CHECKS = {
  doNow: [
    [NPQ4(12 * PIQ4, 12 * 3.14, "Circumference (cm)")],
    [{ t: "num", v: 250, label: "Bearing (°)" }],
    [{ t: "num", v: 115, label: "Angle (°)" }],
    [{ t: "choice", opts: ["0.7", "65%", "³⁄₄"], v: 1, label: "Smallest" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 7, label: "Length (cm)" }], [{ t: "num", v: 6, label: "Length (cm)" }], [{ t: "num", v: 44, label: "Perimeter (cm)" }]],
      yellow: [[{ t: "num", v: 26, label: "Perimeter (cm)" }], [{ t: "num", v: 30, label: "Perimeter (cm)" }], [{ t: "num", v: 38, label: "Perimeter (cm)" }]],
      red: [[{ t: "num", v: 34, label: "Perimeter (cm)" }], [{ t: "num", v: 38, label: "Perimeter (cm)" }], [{ t: "num", v: 8, label: "Height (cm)" }]],
    },
    {
      green: [[{ t: "num", v: 38, label: "Length (cm)" }], [NPQ4(5 * PIQ4, 5 * 3.14, "Length (cm)")], [NPQ4(38 + 5 * PIQ4, 38 + 5 * 3.14, "Perimeter (cm)")]],
      yellow: [[NPQ4(40 + 10 * PIQ4, 40 + 10 * 3.14, "Perimeter (cm)")], [NPQ4(24 + 4 * PIQ4, 24 + 4 * 3.14, "Perimeter (cm)")], [NPQ4(20 + 2.5 * PIQ4, 20 + 2.5 * 3.14, "Perimeter (cm)")]],
      red: [[NPQ4(20 * PIQ4, 20 * 3.14, "Perimeter (cm)")], [NPQ4(12 * PIQ4, 12 * 3.14, "Perimeter (cm)")], [NPQ4(32 + 2 * PIQ4, 32 + 2 * 3.14, "Perimeter (cm)")]],
    },
  ],
  problem: [[{ t: "num", v: 280, label: "(a) Straight edges (cm)" }, NPQ4(280 + 40 * PIQ4, 280 + 40 * 3.14, "(b) Perimeter (cm)"), { t: "num", v: 3, label: "(c) Lengths" }]],
  exitA: [[], []],
  exitB: [[], []],
};
