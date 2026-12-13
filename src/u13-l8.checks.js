// U13-L8: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
// Rounded answers accept 1 d.p. (the answer), 2 d.p., and the same working with π = 3.14; whole-number answers also accept the π = 3.14 version.
const R1Q8 = (x) => Math.round(x * 10 + 1e-9) / 10;
const NPQ8 = (f, label) => ({ t: "num", v: R1Q8(f(Math.PI)), alt: [Math.round(f(Math.PI) * 100) / 100, R1Q8(f(3.14)), Math.round(f(3.14) * 100) / 100], label });
const NIQ8 = (f, label) => ({ t: "num", v: Math.round(f(Math.PI)), alt: [Math.round(f(3.14))], label });
const CHECKS = {
  doNow: [
    [NPQ8((p) => 2 * p + 8, "Perimeter (cm)")],
    [NPQ8((p) => 20 + 4 * p, "Perimeter (cm)")],
    [{ t: "num", v: 70, label: "Angle (°)" }],
    [{ t: "num", v: 0.12, label: "Answer" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 180, label: "Length (m)" }], [NPQ8((p) => 60 * p, "Length (m)")], [NPQ8((p) => 180 + 60 * p, "Length (m)")]],
      yellow: [[NPQ8((p) => 170 + 72 * p, "Length (m)")], [NPQ8((p) => 200 + 64 * p, "Length (m)")], [NPQ8((p) => 2.5 * p, "Length (m)")]],
      red: [[NPQ8((p) => (400 - 70 * p) / 2, "Length (m)")], [NPQ8((p) => 7.2 * p, "Length (m)")], [{ t: "num", v: 20, label: "Length (m)" }]],
    },
    {
      green: [[{ t: "num", v: 5400, label: "Area (m²)" }], [NPQ8((p) => 900 * p, "Area (m²)")], [NPQ8((p) => 5400 + 900 * p, "Area (m²)")]],
      yellow: [[NPQ8((p) => 6120 + 1296 * p, "Area (m²)")], [NPQ8((p) => 200 + 73 * p, "Area (m²)")], [NPQ8((p) => 156 * p, "Area (m²)")]],
      red: [[NIQ8((p) => ((400 - 64 * p) / 2) * 64 + 1024 * p, "Area (m²)")], [NIQ8((p) => 3 * (4800 + 900 * p), "Cost (£)")], [NPQ8((p) => 400 + 124 * p, "Area (m²)")]],
    },
  ],
  problem: [[NPQ8((p) => 168.8 + 73 * p, "(a) Length (m)"), { t: "num", v: 7.67, alt: [7.7, 7.66], label: "(b) Distance (m)" }, NIQ8((p) => 205.936 + p * (37.72 * 37.72 - 36.5 * 36.5), "(c) Area (m²)")]],
  exitA: [[], []],
  exitB: [[], []],
};
