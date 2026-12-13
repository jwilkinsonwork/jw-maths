// U13-L7: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14.
const R1Q7 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ7 = (f, label) => ({ t: "num", v: R1Q7(f(Math.PI)), alt: [Math.round(f(Math.PI) * 100) / 100, R1Q7(f(3.14)), Math.round(f(3.14) * 100) / 100], label });
const CHECKS = {
  doNow: [
    [NPQ7((p) => 9 * p, "Area (cm²)")],
    [NPQ7((p) => 10 * p, "Circumference (cm)")],
    [{ t: "num", v: 12, label: "Sides" }],
    [{ t: "choice", opts: ["²⁄₅", "⁵⁄₈", "⁶⁄₁₅"], v: 0, label: "Answer" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 140, label: "Area (cm²)" }], [NPQ7((p) => 12.5 * p, "Area (cm²)")], [NPQ7((p) => 140 + 12.5 * p, "Area (cm²)")]],
      yellow: [[NPQ7((p) => 144 - 36 * p, "Area (cm²)")], [NPQ7((p) => 200 + 25 * p, "Area (cm²)")], [NPQ7((p) => 80 - 8 * p, "Area (cm²)")]],
      red: [[NPQ7((p) => 180 - 16 * p, "Area (cm²)")], [NPQ7((p) => 54 + 28.125 * p, "Area (cm²)")], [NPQ7((p) => 100 + 50 * p, "Area (cm²)")]],
    },
    {
      green: [[NPQ7((p) => 4 * p, "Length (cm)")], [NPQ7((p) => 4 * p + 20, "Perimeter (cm)")], [NPQ7((p) => 20 * p, "Area (cm²)")]],
      yellow: [[NPQ7((p) => 2 * p + 6, "Perimeter (cm)")], [NPQ7((p) => 7 * p + 14, "Perimeter (cm)")], [{ t: "num", v: 2, label: "Arc = __π (cm)" }]],
      red: [[NPQ7((p) => 21 + 7.5 * p, "Perimeter (cm)")], [NPQ7((p) => 32 * p - 64, "Area (cm²)")], [{ t: "num", v: 60, label: "Angle (°)" }]],
    },
  ],
  problem: [[NPQ7((p) => 1200 * p, "(a) Area (cm²)"), NPQ7((p) => 40 * p + 120, "(b) Length (cm)"), { t: "num", v: 12.28, alt: [12.29, 12.3, 12.27], label: "(c) Cost (£)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
