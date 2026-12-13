// U13-L2: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const SHC2 = ["A rhombus", "A kite", "A square", "A rectangle"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 9.5, label: "Radius (cm)" }],
    [{ t: "num", v: 310, label: "Bearing (°)" }],
    [{ t: "num", v: 9, label: "Number of sides" }],
    [{ t: "choice", opts: ["5/8", "7/12"], v: 0, label: "Bigger" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 5, label: "Length (cm)" }], [{ t: "num", v: 4, label: "Length (cm)" }], [{ t: "num", v: 15, label: "Perimeter (cm)" }]],
      yellow: [[{ t: "num", v: 7.5, label: "Radius (cm)" }], [{ t: "num", v: 5, label: "Radius (cm)" }], [{ t: "yn", v: false, label: "Can it be built?" }]],
      red: [[{ t: "num", v: 11, label: "x" }], [{ t: "num", v: 6, label: "Number of points" }], [{ t: "num", v: 24, label: "Perimeter (cm)" }]],
    },
    {
      green: [[{ t: "choice", opts: SHC2, v: 0, label: "It is…" }], [{ t: "num", v: 20, label: "Perimeter (cm)" }], [{ t: "num", v: 5, label: "Length (cm)" }]],
      yellow: [[{ t: "choice", opts: SHC2, v: 1, label: "It is…" }], [{ t: "num", v: 22, label: "Perimeter (cm)" }], [{ t: "num", v: 60, label: "Angle (°)" }]],
      red: [[{ t: "num", v: 120, label: "Angle (°)" }], [{ t: "num", v: 4, label: "r" }], [{ t: "num", v: 60, label: "Angle (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 20, label: "(a) Perimeter (cm)" }, { t: "num", v: 3, label: "(b) AM (cm)" }, { t: "num", v: 24, label: "(c) Area (cm²)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
