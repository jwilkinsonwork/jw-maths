// U8-L12: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 60, label: "Speed (km/h)" }],
    [{ t: "num", v: 3, label: "Days" }],
    [{ t: "num", v: 21, label: "Depth (cm)" }],
    [{ t: "num", v: 10, label: "Longest side (cm)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 1.2, label: "Multiplier" }],
        [{ t: "num", v: 60, label: "Speed (km/h)" }],
        [{ t: "num", v: 120, label: "Distance (km)" }],
      ],
      yellow: [
        [{ t: "num", v: 54, label: "Distance (km)" }, { t: "num", v: 10, label: "Down by (%)" }],
        [{ t: "num", v: 10, label: "Distance (km)" }],
        [{ t: "num", v: 1.15, label: "Multiplier" }, { t: "num", v: 230, label: "Distance (km)" }],
      ],
      red: [
        [{ t: "num", v: 0.75, label: "Multiplier" }, { t: "num", v: 225, label: "Distance (km)" }],
        [{ t: "num", v: 32, label: "Up by (%)" }],
        [{ t: "num", v: 20, label: "Up by (%)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 0.8, label: "Time multiplier" }],
        [{ t: "num", v: 1.6, label: "Hours" }],
        [{ t: "num", v: 2.4, label: "Hours" }],
      ],
      yellow: [
        [{ t: "num", v: 2, label: "Hours" }],
        [{ t: "num", v: 20, label: "Down by (%)" }],
        [{ t: "num", v: 25, label: "Up by (%)" }],
      ],
      red: [
        [{ t: "num", v: 25, label: "Up by (%)" }],
        [{ t: "num", v: 100, label: "Minutes" }],
        [{ t: "num", v: 33.3, alt: [33, 33.33], label: "Down by (%)" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 90, label: "(a) Minutes" }, { t: "num", v: 20, label: "(b) Faster by (%)" }]],
  exitA: [[{ t: "num", v: 0.75, label: "Multiplier" }], [{ t: "num", v: 1.6, label: "Hours" }]],
  exitB: [[{ t: "num", v: 1.15, label: "Multiplier" }], [{ t: "num", v: 25, label: "Up by (%)" }]],
};
