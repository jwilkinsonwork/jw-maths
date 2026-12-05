// U7-L8: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 15, label: "Speed (km/h)" }],
    [{ t: "num", v: 4, label: "Rate" }],
    [{ t: "num", v: 1000, label: "Estimate" }],
    [{ t: "num", v: 115, label: "Corresponding (°)" }, { t: "num", v: 65, label: "Next to it (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 10, label: "Displacement (m)" }],
        [{ t: "num", v: 40, label: "Seconds" }],
        [{ t: "num", v: 10, label: "Displacement (m)" }],
      ],
      yellow: [
        [{ t: "num", v: 6, label: "6 s" }, { t: "num", v: 10, label: "14 s" }, { t: "num", v: 8, label: "20 s" }],
        [{ t: "num", v: 12, label: "Displacement (m)" }, { t: "num", v: 18, label: "Seconds" }],
        [{ t: "choice", opts: ["Halfway round", "A quarter of the way round", "Back at the start"], v: 0, label: "Furthest" }, { t: "num", v: 50, label: "Displacement (m)" }],
      ],
      red: [
        [{ t: "num", v: 5, label: "First time (s)" }, { t: "num", v: 15, label: "Second time (s)" }],
        [{ t: "num", v: 14, label: "Seconds" }, { t: "num", v: 70, label: "Distance (m)" }],
        [{ t: "choice", opts: ["A rectangle, 8 m side first", "A rectangle, 6 m side first", "A square"], v: 0, label: "Shape" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 25, label: "Distance (m)" }],
        [{ t: "num", v: 40, label: "Distance (m)" }, { t: "num", v: 0, label: "Displacement (m)" }],
        [{ t: "choice", opts: ["A", "B"], v: 0, label: "Distance-time" }],
      ],
      yellow: [
        [{ t: "num", v: 28, label: "Perimeter (m)" }, { t: "num", v: 14, label: "Seconds" }],
        [{ t: "num", v: 14, label: "Distance (m)" }, { t: "num", v: 10, label: "Displacement (m)" }],
        [{ t: "num", v: 4, label: "Speed (m/s)" }],
      ],
      red: [
        [{ t: "num", v: 60, label: "Distance (m)" }, { t: "num", v: 20, label: "Displacement (m)" }],
        [{ t: "num", v: 20, label: "Difference (m)" }],
        [{ t: "num", v: 5, label: "Speed (m/s)" }, { t: "num", v: 0, label: "Displacement (m)" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 28, label: "(a) Seconds" }, { t: "num", v: 100, label: "(b) Displacement (m)" }, { t: "num", v: 140, label: "(c) Distance (m)" }]],
  exitA: [[{ t: "num", v: 10, label: "Displacement (m)" }], [{ t: "num", v: 40, label: "Distance (m)" }]],
  exitB: [[{ t: "num", v: 8, label: "Displacement (m)" }], [{ t: "num", v: 32, label: "Distance (m)" }]],
};
