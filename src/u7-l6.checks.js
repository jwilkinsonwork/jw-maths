// U7-L6: how each question is checked in student mode.
const CK_ST = ["Stopped", "Moving slowly", "Going back"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 72, label: "km/h" }],
    [{ t: "num", v: 52, label: "Litres" }],
    [{ t: "num", v: 65, label: "Smallest" }],
    [{ t: "num", v: 75, label: "x (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 30, label: "Distance (km)" }],
        [{ t: "num", v: 15, label: "Speed (km/h)" }],
        [{ t: "choice", opts: CK_ST, v: 0, label: "Happening" }, { t: "num", v: 1, label: "Hours" }],
      ],
      yellow: [
        [{ t: "num", v: 24, label: "(2, ?)" }, { t: "num", v: 3, label: "(?, 24)" }, { t: "num", v: 42, label: "(4, ?)" }],
        [{ t: "num", v: 20, label: "First (km/h)" }, { t: "num", v: 30, label: "Last (km/h)" }],
        [{ t: "choice", opts: ["First", "Second", "Third"], v: 2, label: "Fastest" }, { t: "num", v: 25, label: "Speed (km/h)" }],
      ],
      red: [
        [{ t: "num", v: 1.5, label: "Hours" }, { t: "num", v: 6, label: "Distance (km)" }],
        [{ t: "num", v: 20, label: "Speed (km/h)" }],
        [{ t: "num", v: 30, label: "First (km/h)" }, { t: "num", v: 30, label: "Last (km/h)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 20, label: "Average speed (km/h)" }],
        [{ t: "num", v: 100, label: "Distance (km)" }, { t: "num", v: 5, label: "Time (hours)" }, { t: "num", v: 20, label: "Average (km/h)" }],
        [{ t: "num", v: 40, label: "Average speed (km/h)" }],
      ],
      yellow: [
        [{ t: "num", v: 1, label: "First part (h)" }, { t: "num", v: 3, label: "Second part (h)" }, { t: "num", v: 30, label: "Average (km/h)" }],
        [{ t: "num", v: 20, label: "Average (km/h)" }],
        [{ t: "num", v: 9, label: "Distance (km)" }],
      ],
      red: [
        [{ t: "num", v: 20, label: "Average (km/h)" }],
        [{ t: "num", v: 60, label: "Speed (km/h)" }],
        [{ t: "num", v: 12, label: "Speed (km/h)" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 10, label: "(a) km/h" }, { t: "choice", opts: ["A", "B"], v: 1, label: "(b) Winner" }, { t: "num", v: 5, label: "By (minutes)" }]],
  exitA: [[{ t: "num", v: 25, label: "Speed (km/h)" }], [{ t: "num", v: 20, label: "Average (km/h)" }]],
  exitB: [[{ t: "num", v: 20, label: "Speed (km/h)" }], [{ t: "num", v: 30, label: "Average (km/h)" }]],
};
