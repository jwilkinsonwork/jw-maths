// U9-L1: how each question is checked in student mode.
const T3 = ["Qualitative", "Discrete", "Continuous"], PR = ["Leading", "Ambiguous", "Restrictive"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: 1.3, label: "Multiplier" }],
    [{ t: "num", v: 4, label: "y" }],
    [{ t: "num", v: 50, label: "Speed (km/h)" }],
    [{ t: "num", v: 1, label: "Triangles" }],
  ],
  activity: [
    {
      green: [
        [{ t: "choice", opts: ["Qualitative", "Quantitative"], v: 0, label: "Type" }],
        [{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }],
        [{ t: "num", v: 2, label: "Continuous" }],
      ],
      yellow: [
        [{ t: "choice", opts: T3, v: 2, label: "Type" }],
        [{ t: "choice", opts: T3, v: 1, label: "Type" }],
        [{ t: "num", v: 2, label: "Quantitative" }, { t: "choice", opts: ["type", "number of legs", "mass"], v: 2, label: "Continuous" }],
      ],
      red: [
        [{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }, { t: "num", v: 101, label: "Amounts" }],
        [{ t: "choice", opts: ["Discrete", "Continuous"], v: 1, label: "Type" }],
        [{ t: "choice", opts: ["favourite sport", "number of goals scored", "team name"], v: 1, label: "Mean of" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: T3, v: 0, label: "Type" }],
        [{ t: "choice", opts: PR, v: 0, label: "Problem" }],
        [{ t: "num", v: 2, label: "Value" }],
      ],
      yellow: [
        [{ t: "choice", opts: T3, v: 2, label: "Type" }],
        [{ t: "choice", opts: PR, v: 1, label: "Problem" }],
        [{ t: "num", v: 0, label: "Pets" }],
      ],
      red: [
        [{ t: "num", v: 2, label: "Boxes" }, { t: "choice", opts: ["Yes", "No"], v: 0, label: "Restrictive" }],
        [{ t: "choice", opts: PR, v: 2, label: "Problem" }, { t: "choice", opts: ["Yes", "No"], v: 1, label: "Most popular?" }],
        [{ t: "choice", opts: ["How tall are you?", "How many pens do you own?", "What is your shoe size?", "What is your favourite colour?"], v: 0, label: "Question" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["£1", "£1.50", "£2.50"], v: 0, label: "(a) In two boxes" }, { t: "choice", opts: ["They already buy breakfast", "The question is too long", "There are too many boxes"], v: 0, label: "(b) Unfair because" }]],
  exitA: [[{ t: "choice", opts: ["Discrete", "Continuous"], v: 1, label: "Type" }], [{ t: "choice", opts: PR, v: 0, label: "Problem" }]],
  exitB: [[{ t: "choice", opts: ["Discrete", "Continuous"], v: 0, label: "Type" }], [{ t: "choice", opts: PR, v: 1, label: "Problem" }]],
};
