// U13-L1: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const CHECKS = {
  doNow: [
    [{ t: "num", v: 2, label: "How many points?" }],
    [{ t: "num", v: 110, label: "Bearing (°)" }],
    [{ t: "num", v: 720, label: "Angle sum (°)" }],
    [{ t: "choice", opts: ["3/7", "3/8"], v: 0, label: "Bigger" }],
  ],
  activity: [
    {
      green: [[{ t: "choice", opts: ["A radius", "A diameter", "A chord", "A tangent"], v: 0, label: "It is…" }], [{ t: "choice", opts: ["A radius", "A diameter", "A chord", "A tangent"], v: 1, label: "It is…" }], [{ t: "choice", opts: ["A radius", "A diameter", "A chord", "A tangent"], v: 2, label: "It is…" }]],
      yellow: [[{ t: "num", v: 17, label: "Length (cm)" }], [{ t: "num", v: 11.5, label: "Length (cm)" }], [{ t: "yn", v: false, label: "Can it?" }]],
      red: [[{ t: "num", v: 4, label: "Length (cm)" }], [{ t: "num", v: 12, label: "Length (cm)" }], [{ t: "num", v: 5, label: "Length (cm)" }]],
    },
    {
      green: [[{ t: "choice", opts: ["OA and OB", "OA and AB", "OB and AB"], v: 0, label: "Equal sides" }], [{ t: "num", v: 65, label: "Angle (°)" }], [{ t: "num", v: 17, label: "Length (cm)" }]],
      yellow: [[{ t: "num", v: 35, label: "Angle (°)" }], [{ t: "num", v: 130, label: "Angle (°)" }], [{ t: "num", v: 7, label: "Length (cm)" }]],
      red: [[{ t: "num", v: 30, label: "Length (cm)" }], [{ t: "num", v: 12, label: "Length (cm)" }], [{ t: "num", v: 75, label: "Angle (°)" }]],
    },
  ],
  problem: [[{ t: "num", v: 4, label: "(a) Distance (cm)" }, { t: "num", v: 24, label: "(b) Perimeter (cm)" }, { t: "num", v: 6, label: "(c) Distance (cm)" }]],
  exitA: [[], []],
  exitB: [[], []],
};
