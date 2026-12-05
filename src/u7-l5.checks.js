// U7-L5: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 3, label: "Rate" }],
    [{ t: "num", v: 17, label: "Cost (£)" }],
    [{ t: "num", v: 3700, label: "Rounded" }],
    [{ t: "num", v: 64, label: "Opposite (°)" }, { t: "num", v: 116, label: "Next to it (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 50, label: "Speed (km/h)" }],
        [{ t: "num", v: 45, label: "Distance (km)" }],
        [{ t: "num", v: 3, label: "Hours" }],
      ],
      yellow: [
        [{ t: "num", v: 8, label: "Speed (m/s)" }],
        [{ t: "num", v: 48, label: "Speed (km/h)" }],
        [{ t: "num", v: 40, label: "Minutes" }],
      ],
      red: [
        [{ t: "num", v: 75, label: "Speed (km/h)" }],
        [{ t: "num", v: 1500, label: "Distance (km)" }],
        [{ t: "num", v: 20, label: "Speed (m/s)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 36, label: "km/h" }],
        [{ t: "num", v: 50, label: "Speed (km/h)" }],
        [{ t: "num", v: 72, label: "20 m/s in km/h" }, { t: "choice", opts: ["20 m/s", "60 km/h"], v: 0, label: "Faster" }],
      ],
      yellow: [
        [{ t: "num", v: 15, label: "m/s" }],
        [{ t: "num", v: 64, label: "km/h" }],
        [{ t: "choice", opts: ["A", "B"], v: 0, label: "Faster" }, { t: "num", v: 5, label: "By (km/h)" }],
      ],
      red: [
        [{ t: "choice", opts: ["The cheetah", "The car"], v: 0, label: "Faster" }, { t: "num", v: 8, label: "By (km/h)" }],
        [{ t: "num", v: 25, label: "Metres" }],
        [{ t: "num", v: 75, label: "mph" }, { t: "choice", opts: ["Over the limit", "Under the limit"], v: 0, label: "Limit" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Ella", "Ben"], v: 1, label: "Faster" }, { t: "num", v: 2, label: "By (km/h)" }]],
  exitA: [[{ t: "num", v: 60, label: "Speed (km/h)" }], [{ t: "num", v: 54, label: "km/h" }]],
  exitB: [[{ t: "num", v: 50, label: "Speed (km/h)" }], [{ t: "num", v: 90, label: "km/h" }]],
};
