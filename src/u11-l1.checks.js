// U11-L1: how each question is checked in student mode.
const CHECKS = {
  doNow: [
    [{ t: "num", v: 12, label: "Missing" }],
    [{ t: "num", v: 40, label: "y" }],
    [{ t: "num", v: 8, label: "Mean" }],
    [{ t: "num", v: 6, label: "x" }, { t: "num", v: 2, label: "y" }],
  ],
  activity: [
    {
      green: [[{ t: "num", v: 4, label: "Polygons" }], [{ t: "num", v: 6, label: "Sides" }], [{ t: "choice", opts: ["Hexagon", "Heptagon", "Octagon", "Decagon"], v: 2, label: "Name" }]],
      yellow: [[{ t: "choice", opts: ["It has a curved side", "It isn't closed", "Its sides cross"], v: 1, label: "Reason" }], [{ t: "num", v: 16, label: "Vertices" }], [{ t: "num", v: 18, label: "Sides" }]],
      red: [[{ t: "num", v: 8, label: "Sides" }], [{ t: "choice", opts: ["Yes", "No: the sides must not cross"], v: 1, label: "Right?" }], [{ t: "num", v: 10, label: "Sides" }]],
    },
    {
      green: [[{ t: "num", v: 3, label: "Regular" }], [{ t: "num", v: 2, label: "Concave" }], [{ t: "num", v: 2, label: "Diagonals" }]],
      yellow: [[{ t: "choice", opts: ["Its angles are not all equal", "Its sides are not all equal", "It is concave"], v: 0, label: "Reason" }], [{ t: "num", v: 7, label: "Diagonals" }], [{ t: "num", v: 3, label: "Shapes" }]],
      red: [[{ t: "num", v: 12, label: "Sides" }], [{ t: "choice", opts: ["Yes", "No: its angles add to 180°, so none can be reflex"], v: 1, label: "Answer" }], [{ t: "num", v: 9, label: "Diagonals" }]],
    },
  ],
  problem: [[{ t: "num", v: 6, label: "(a) Sides" }, { t: "num", v: 1, label: "(b) Reflex angles" }, { t: "choice", opts: ["Convex", "Concave"], v: 1, label: "(c)" }]],
  exitA: [[{ t: "num", v: 13, label: "Sides" }], [{ t: "num", v: 6, label: "Diagonals" }]],
  exitB: [[{ t: "num", v: 14, label: "Sides" }], [{ t: "num", v: 4, label: "Diagonals" }]],
};
