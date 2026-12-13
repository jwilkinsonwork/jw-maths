// U13-L3: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14.
const R1Q3 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ3 = (exact, w314, label) => ({ t: "num", v: R1Q3(exact), alt: [Math.round(exact * 100) / 100, R1Q3(w314), Math.round(w314 * 100) / 100], label });
const PIQ3 = Math.PI;
const CHECKS = {
  doNow: [
    [{ t: "num", v: 22, label: "Perimeter (cm)" }],
    [{ t: "num", v: 90, label: "Angle (°)" }],
    [{ t: "num", v: 3240, label: "Angle sum (°)" }],
    [{ t: "choice", opts: ["0.4", "0.38", "0.395"], v: 0, label: "Largest" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 8, label: "C = __π (cm)" }], [NPQ3(8 * PIQ3, 8 * 3.14, "Length (cm)")], [{ t: "num", v: 4, label: "Radius (cm)" }]],
      yellow: [[NPQ3(15 * PIQ3, 15 * 3.14, "Length (cm)")], [NPQ3(18 * PIQ3, 18 * 3.14, "Length (cm)")], [{ t: "num", v: 5, label: "C = __π (cm)" }]],
      red: [[NPQ3(40 / PIQ3, 40 / 3.14, "Diameter (cm)")], [{ t: "num", v: 15, label: "Radius (cm)" }], [NPQ3(6 * PIQ3, 6 * 3.14, "Length (cm)")]],
    },
    {
      green: [[NPQ3(5 * PIQ3, 5 * 3.14, "Length (cm)")], [{ t: "num", v: 10, label: "Length (cm)" }], [NPQ3(5 * PIQ3 + 10, 5 * 3.14 + 10, "Perimeter (cm)")]],
      yellow: [[NPQ3(7 * PIQ3, 7 * 3.14, "Length (cm)")], [NPQ3(3 * PIQ3 + 6, 3 * 3.14 + 6, "Perimeter (cm)")], [NPQ3(5 * PIQ3 + 10, 5 * 3.14 + 10, "Perimeter (cm)")]],
      red: [[NPQ3(4 * PIQ3 + 16, 4 * 3.14 + 16, "Perimeter (cm)")], [{ t: "num", v: 24, label: "Length (cm)" }], [NPQ3(2 * (5 * PIQ3 + 10), 2 * (5 * 3.14 + 10), "Perimeter (cm)")]],
    },
  ],
  problem: [[{ t: "num", v: 70, label: "(a) C = __π (cm)" }, { ...NPQ3(70 * PIQ3, 70 * 3.14, "(b) Circumference (cm)"), alt: [Math.round(70 * PIQ3 * 100) / 100, 220, 219.8] }, { t: "num", v: 45, label: "(c) Complete turns" }]],
  exitA: [[], []],
  exitB: [[], []],
};
