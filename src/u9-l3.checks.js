// U9-L3: how each question is checked in student mode.
const GG = ["0–9", "10–19", "20–29", "30–39"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 17, label: "Frequency" }],
    [{ t: "num", v: 80, label: "Speed (km/h)" }],
    [{ t: "num", v: 80, label: "Distance (m)" }],
    [{ t: "num", v: 24, label: "Perimeter (cm)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "num", v: 9, label: "Frequency" }],
        [{ t: "num", v: 11, label: "Height" }],
        [{ t: "num", v: 11, label: "Frequency" }],
      ],
      yellow: [
        [{ t: "num", v: 30, label: "Total" }, { t: "num", v: 8, label: "How many more" }],
        [{ t: "num", v: 8, label: "Height" }],
        [{ t: "num", v: 48, label: "Percentage" }],
      ],
      red: [
        [{ t: "num", v: 13, label: "Frequency" }],
        [{ t: "num", v: 8, label: "x" }],
        [{ t: "num", v: 8, label: "0–9 bar" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: ["Red", "Blue"], v: 1, label: "Wrong bar" }],
        [{ t: "num", v: 8, label: "Missing" }],
        [{ t: "choice", opts: GG, v: 1, label: "Wrong bar" }, { t: "num", v: 2, label: "By" }],
      ],
      yellow: [
        [{ t: "num", v: 3, label: "Missing" }],
        [{ t: "num", v: 2, label: "Ages" }],
        [{ t: "num", v: 7, label: "Frequency" }],
      ],
      red: [
        [{ t: "choice", opts: ["20–29", "30–39"], v: 0, label: "Wrong bar" }, { t: "num", v: 4, label: "Correct height" }],
        [{ t: "num", v: 15, label: "People" }],
        [{ t: "num", v: 5, label: "Frequency" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Cat", "Dog", "Fish", "Rabbit"], v: 1, label: "(a) Wrong bar" }, { t: "num", v: 30, label: "(b) People asked" }]],
  exitA: [[{ t: "num", v: 21, label: "Total" }], [{ t: "num", v: 3, label: "Too tall by" }]],
  exitB: [[{ t: "num", v: 25, label: "Total" }], [{ t: "num", v: 3, label: "Too short by" }]],
};
