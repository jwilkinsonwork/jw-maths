// U4-L7: how each question is checked in student mode. A gradient can be typed as a whole number, a fraction like 1/2 or −2/3, or a decimal. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N47 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const G47 = (v) => N47(v, "Gradient");
const CHECKS = {
  doNow: [[N47(3, "y")], [N47(2, "Largest integer")], [N47(13, "Value")], [N47(5, "Length")]],
  activity: [
    {
      green: [[G47(3)], [G47(-2)], [G47(2)], [{ t: "choice", opts: ["up", "down"], v: 1, label: "Direction" }], [{ t: "choice", opts: ["gradient 3", "gradient 6"], v: 1, label: "Steeper" }]],
      yellow: [[G47(4)], [G47(-3)], [G47(5)], [{ t: "choice", opts: ["gradient −5", "gradient 4"], v: 0, label: "Steeper" }], [N47(7, "y")]],
      red: [[N47(0, "y")], [G47(3)], [N47(-2, "y")], [{ t: "yn", v: true, label: "Goes through it?" }], [G47(0.5)]],
    },
    {
      green: [[G47(2)], [G47(-3)], [G47(5)], [G47(-2)], [G47(0.5)]],
      yellow: [[G47(3)], [G47(-3)], [G47(-3)], [G47(0.5)], [{ t: "choice", opts: ["y = 2x + 7", "y = −5x + 1"], v: 1, label: "Steeper" }]],
      red: [[G47(-2 / 3)], [N47(10, "k")], [N47(4, "a")], [{ t: "eq", v: "y = 3x - 2", label: "Equation" }], [{ t: "yn", v: true, label: "One line?" }]],
    },
  ],
  problem: [[N47(1 / 12, "(a) Gradient of A"), N47(0.1, "(b) Gradient of B"), { t: "choice", opts: ["A only", "B only", "both", "neither"], v: 0, label: "(c) Allowed" }, N47(720, "(d) Distance across (cm)")]],
  exitA: [[], []],
  exitB: [[], []],
};
