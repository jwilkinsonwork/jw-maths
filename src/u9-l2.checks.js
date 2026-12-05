// U9-L2: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "choice", opts: ["Discrete", "Continuous"], v: 1, label: "Type" }],
    [{ t: "num", v: 14, label: "y" }],
    [{ t: "num", v: 5, label: "Speed (km/h)" }],
    [{ t: "num", v: 10, label: "Diagonal (cm)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 8, label: "Frequency" }],
        [{ t: "num", v: 2, label: "Gates" }, { t: "num", v: 3, label: "Single marks" }],
        [{ t: "num", v: 23, label: "Total" }],
      ],
      yellow: [
        [{ t: "num", v: 32, label: "Total" }, { t: "choice", opts: ["Cat", "Dog", "Fish", "Other"], v: 1, label: "Most common" }],
        [{ t: "num", v: 7, label: "Fourth" }],
        [{ t: "num", v: 37, label: "Total" }],
      ],
      red: [
        [{ t: "num", v: 26, label: "Tennis (%)" }],
        [{ t: "num", v: 22, label: "Frequency" }],
        [{ t: "num", v: 14, label: "Walk" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: ["0–9", "10–19", "20–29"], v: 1, label: "Group" }],
        [{ t: "num", v: 6, label: "Groups" }],
        [{ t: "num", v: 10, label: "People" }],
      ],
      yellow: [
        [{ t: "num", v: 3, label: "Frequency" }],
        [{ t: "num", v: 15, label: "People" }],
        [{ t: "num", v: 5, label: "Groups" }],
      ],
      red: [
        [{ t: "num", v: 40, label: "Percentage" }],
        [{ t: "choice", opts: ["Yes", "No"], v: 1, label: "Can you tell?" }, { t: "num", v: 11, label: "Most" }],
        [{ t: "num", v: 8, label: "Groups" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["60–69", "70–79", "80–89", "90–99"], v: 1, label: "(a) Most" }, { t: "num", v: 10, label: "(b) Faster than 80 s" }]],
  exitA: [[{ t: "num", v: 30, label: "Total" }], [{ t: "num", v: 14, label: "Values" }]],
  exitB: [[{ t: "num", v: 24, label: "Total" }], [{ t: "num", v: 15, label: "Values" }]],
};
