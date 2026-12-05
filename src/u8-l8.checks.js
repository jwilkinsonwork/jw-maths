// U8-L8: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 9, label: "y" }],
    [{ t: "num", v: 2.5, label: "Gradient" }],
    [{ t: "num", v: 15, label: "Missing number" }],
    [{ t: "num", v: 3, label: "Hexagons" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 24, label: "Builder-days" }],
        [{ t: "num", v: 6, label: "Days" }],
        [{ t: "num", v: 4, label: "Days" }],
      ],
      yellow: [
        [{ t: "num", v: 10, label: "Hours" }],
        [{ t: "num", v: 2, label: "Hours" }],
        [{ t: "num", v: 12, label: "Each (£)" }, { t: "num", v: 10, label: "People" }],
      ],
      red: [
        [{ t: "num", v: 6, label: "Hours" }, { t: "num", v: 9, label: "Taps" }],
        [{ t: "num", v: 2, label: "Hours" }],
        [{ t: "num", v: 7.5, label: "Days" }],
      ],
    },
    {
      green: [
        [{ t: "num", v: 0.5, label: "y is multiplied by" }],
        [{ t: "num", v: 2 / 3, alt: [0.67, 0.667], label: "y is multiplied by" }],
        [{ t: "num", v: 3, label: "y" }],
      ],
      yellow: [
        [{ t: "num", v: 20, label: "Days" }],
        [{ t: "num", v: 1.5, label: "Scale factor" }, { t: "num", v: 8, label: "Days" }],
        [{ t: "num", v: 8, label: "y" }],
      ],
      red: [
        [{ t: "num", v: 15, label: "Days" }],
        [{ t: "num", v: 2.5, label: "Scale factor" }, { t: "num", v: 6, label: "y" }],
        [{ t: "num", v: 10, label: "People" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 48, label: "(a) Person-hours" }, { t: "num", v: 11, label: "(b) Hours" }]],
  exitA: [[{ t: "num", v: 6, label: "Days" }], [{ t: "num", v: 2 / 3, alt: [0.67, 0.667], label: "y is multiplied by" }]],
  exitB: [[{ t: "num", v: 3, label: "Hours" }], [{ t: "num", v: 0.8, label: "y is multiplied by" }]],
};
