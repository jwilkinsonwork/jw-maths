// U8-L11: how each question is checked in student mode.
const DIR2 = ["Direct", "Inverse"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 12, label: "x" }],
    [{ t: "num", v: 4, label: "y" }],
    [{ t: "num", v: 26, label: "Litres" }],
    [{ t: "num", v: 7, label: "Less than (cm)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 30, label: "Distance (km)" }],
        [{ t: "choice", opts: DIR2, v: 0, label: "Type" }, { t: "num", v: 50, label: "Constant" }],
        [{ t: "num", v: 15, label: "Speed (km/h)" }],
      ],
      yellow: [
        [{ t: "num", v: 120, label: "1.5 hours (km)" }, { t: "num", v: 320, label: "4 hours (km)" }],
        [{ t: "num", v: 3, label: "40 km/h (hours)" }, { t: "num", v: 2, label: "60 km/h (hours)" }],
        [{ t: "choice", opts: DIR2, v: 0, label: "Type" }, { t: "num", v: 150, label: "Distance (km)" }],
      ],
      red: [
        [{ t: "choice", opts: DIR2, v: 1, label: "Type" }, { t: "num", v: 90, label: "Constant" }, { t: "num", v: 2.5, label: "Hours" }],
        [{ t: "num", v: 3, label: "Distance (km)" }, { t: "num", v: 6, label: "Speed (km/h)" }],
        [{ t: "num", v: 80, label: "Speed (km/h)" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 60, label: "Speed (km/h)" }],
        [{ t: "num", v: 3, label: "Hours" }],
        [{ t: "num", v: 150, label: "Distance (km)" }],
      ],
      yellow: [
        [{ t: "num", v: 5, label: "Speed (m/s)" }],
        [{ t: "num", v: 1.5, label: "Hours" }, { t: "num", v: 90, label: "Minutes" }],
        [{ t: "num", v: 40, label: "Speed (km/h)" }],
      ],
      red: [
        [{ t: "num", v: 24, label: "Speed (km/h)" }, { t: "num", v: 16, label: "Distance (km)" }],
        [{ t: "num", v: 3, label: "There (hours)" }, { t: "num", v: 4, label: "Back (hours)" }],
        [{ t: "choice", opts: ["Sam", "Mo"], v: 0, label: "Faster" }, { t: "num", v: 0.5, label: "By (m/s)" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 36, label: "(a) Minutes" }, { t: "num", v: 9, label: "(b) Speed (km/h)" }]],
  exitA: [[{ t: "num", v: 60, label: "Speed (km/h)" }], [{ t: "num", v: 2, label: "Hours" }]],
  exitB: [[{ t: "num", v: 3, label: "Hours" }], [{ t: "num", v: 15, label: "Speed (km/h)" }]],
};
