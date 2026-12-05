// U7-L4: how each question is checked in student mode.
const CK_SH3 = ["A straight line", "A curve that gets steeper", "A curve that gets flatter"];
const CHECKS = {
  doNow: [
    [{ t: "num", v: -6, label: "Rate" }],
    [{ t: "num", v: 63, label: "y" }],
    [{ t: "num", v: 3, label: "x" }, { t: "num", v: 7, label: "y" }],
    [{ t: "num", v: 57, label: "x (°)" }],
  ],
  activity: [
    {
      green: [
        [{ t: "choice", opts: CK_SH3, v: 0, label: "Graph" }],
        [{ t: "choice", opts: ["At the start", "At the end", "The same all the time"], v: 0, label: "Faster" }],
        [{ t: "num", v: 3, label: "cm per second" }],
      ],
      yellow: [
        [{ t: "num", v: 3, label: "0 to 5 s" }, { t: "num", v: 1, label: "5 to 10 s" }],
        [{ t: "num", v: 3, label: "Bottom (cm/s)" }, { t: "num", v: 1, label: "Top (cm/s)" }, { t: "choice", opts: ["The bottom one", "The top one"], v: 1, label: "Wider" }],
        [{ t: "choice", opts: ["Narrow at the bottom and wide at the top", "Wide at the bottom and narrow at the top", "A cylinder"], v: 0, label: "Container" }],
      ],
      red: [
        [{ t: "num", v: 3, label: "Bottom (cm/s)" }, { t: "num", v: 2, label: "Top (cm/s)" }],
        [{ t: "num", v: 7, label: "Seconds" }],
        [{ t: "num", v: 2, label: "Rate" }],
      ],
    },
    {
      green: [
        [{ t: "choice", opts: ["A", "B", "C"], v: 0, label: "Graph" }],
        [{ t: "choice", opts: ["Faster and faster", "More and more slowly", "At a constant rate"], v: 1, label: "Increasing" }],
        [{ t: "choice", opts: ["Up", "Down"], v: 1, label: "Up or down" }, { t: "choice", opts: ["Steeper", "Flatter"], v: 1, label: "Steeper or flatter" }],
      ],
      yellow: [
        [{ t: "num", v: 17, label: "Height (cm)" }, { t: "choice", opts: CK_SH3, v: 1, label: "Graph" }],
        [{ t: "num", v: 16, label: "First 10 min" }, { t: "num", v: 4, label: "Next 10 min" }],
        [{ t: "choice", opts: ["A smooth arch", "A straight line up, then a straight line down", "Up, then flat"], v: 0, label: "Sketch" }],
      ],
      red: [
        [{ t: "choice", opts: ["Up, flat, then a sudden jump up, then flat", "Up, then a sudden jump up, then flat", "Up, flat, then down"], v: 0, label: "Sketch" }],
        [{ t: "num", v: 60, label: "7–8 am" }, { t: "num", v: 30, label: "8–9 am" }, { t: "num", v: 10, label: "9–10 am" }, { t: "choice", opts: ["Steeper", "Flatter"], v: 1, label: "Graph" }],
        [{ t: "num", v: 5, label: "Height in A (cm)" }, { t: "choice", opts: ["A", "B"], v: 1, label: "Higher" }],
      ],
    },
  ],
  problem: [[{ t: "num", v: 3, label: "(a) cm per second" }, { t: "choice", opts: ["A cylinder, then a part that gets wider", "A cylinder, then a part that gets narrower", "One cylinder"], v: 0, label: "(b) Container" }]],
  exitA: [[{ t: "num", v: 3, label: "Rate" }], [{ t: "choice", opts: ["Faster", "Slower"], v: 0, label: "As it fills" }]],
  exitB: [[{ t: "num", v: 4, label: "Rate" }], [{ t: "choice", opts: ["Faster", "Slower"], v: 1, label: "As it fills" }]],
};
