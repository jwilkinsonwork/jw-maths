// U7-L7: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 15, label: "Average speed (km/h)" }],
    [{ t: "num", v: -10, label: "Rate" }],
    [{ t: "num", v: 3.5, label: "Rounded", keep: "3.5" }],
    [{ t: "num", v: 68, label: "Alternate (°)" }, { t: "num", v: 112, label: "Next to it (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 30, label: "Distance (km)" }],
        [{ t: "num", v: 1, label: "Hours" }],
        [{ t: "num", v: 5, label: "Hours" }],
      ],
      yellow: [
        [{ t: "num", v: 10, label: "(2, ?)" }, { t: "num", v: 10, label: "(3, ?)" }, { t: "num", v: 5.5, label: "(?, 0)" }],
        [{ t: "num", v: 15, label: "Distance (km)" }],
        [{ t: "num", v: 0.5, label: "First time (h)" }, { t: "num", v: 2.5, label: "Second time (h)" }],
      ],
      red: [
        [{ t: "num", v: 4, label: "Hours" }],
        [{ t: "num", v: 12, label: "Distance (km)" }],
        [{ t: "num", v: 1, label: "From (h)" }, { t: "num", v: 4, label: "To (h)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 30, label: "Speed (km/h)" }],
        [{ t: "num", v: 12, label: "Distance travelled (km)" }, { t: "num", v: 0, label: "Displacement (km)" }],
        [{ t: "num", v: 10, label: "Average speed (km/h)" }],
      ],
      yellow: [
        [{ t: "num", v: 12, label: "Out (km/h)" }, { t: "num", v: 6, label: "Back (km/h)" }],
        [{ t: "num", v: 40, label: "Distance (km)" }, { t: "num", v: 10, label: "Average (km/h)" }],
        [{ t: "num", v: 40, label: "There (km/h)" }, { t: "num", v: 60, label: "Back (km/h)" }],
      ],
      red: [
        [{ t: "num", v: 3, label: "Hours" }, { t: "num", v: 8, label: "Average (km/h)" }],
        [{ t: "num", v: 40, label: "Average (km/h)" }],
        [{ t: "num", v: 2, label: "Hours" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 60, label: "(a) km/h" }, { t: "num", v: 40, label: "(b) km/h" }]],
  exitA: [[{ t: "num", v: 20, label: "Speed (km/h)" }], [{ t: "num", v: 5, label: "Average (km/h)" }]],
  exitB: [[{ t: "num", v: 10, label: "Speed (km/h)" }], [{ t: "num", v: 4, label: "Average (km/h)" }]],
};
