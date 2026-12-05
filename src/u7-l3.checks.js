// U7-L3: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 51, label: "Litres" }],
    [{ t: "num", v: 30, label: "Share 1 (£)" }, { t: "num", v: 18, label: "Share 2 (£)" }],
    [{ t: "text", v: ["y=4x+2", "y=2+4x"], label: "Equation" }],
    [{ t: "num", v: 45, label: "x (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 50, label: "Litres" }],
        [{ t: "num", v: 8, label: "Minutes" }],
        [{ t: "num", v: 60, label: "(4, ?)" }, { t: "num", v: 60, label: "(7, ?)" }, { t: "num", v: 10, label: "(?, 0)" }],
      ],
      yellow: [
        [{ t: "num", v: 10, label: "Height (cm)" }],
        [{ t: "num", v: 90, label: "Battery (%)" }],
        [{ t: "num", v: 6, label: "Floor" }],
      ],
      red: [
        [{ t: "num", v: 10, label: "Minutes" }],
        [{ t: "num", v: 8, label: "Minutes" }],
        [{ t: "num", v: 4, label: "Minutes" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 0, label: "Rate" }],
        [{ t: "num", v: 50, label: "Down by (litres)" }, { t: "num", v: 5, label: "Time (minutes)" }],
        [{ t: "num", v: -10, label: "Litres per minute" }],
      ],
      yellow: [
        [{ t: "num", v: -4, label: "cm per hour" }],
        [{ t: "num", v: 12, label: "Section 1" }, { t: "num", v: 0, label: "Section 2" }, { t: "num", v: -12, label: "Section 3" }],
        [{ t: "choice", opts: ["Tank A", "Tank B"], v: 0, label: "Faster" }],
      ],
      red: [
        [{ t: "num", v: -12, label: "Rate" }],
        [{ t: "num", v: 1, label: "Minutes longer" }],
        [{ t: "num", v: 10, label: "x" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 24, label: "(a) Litres" }, { t: "num", v: 10, label: "(b) Hours" }]],
  exitA: [[{ t: "num", v: 6, label: "Minutes" }], [{ t: "num", v: -10, label: "Rate" }]],
  exitB: [[{ t: "num", v: 7, label: "Minutes" }], [{ t: "num", v: -5, label: "Rate" }]],
};
