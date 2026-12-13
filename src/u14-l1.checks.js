// U14-L1: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N14 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [
    [{ t: "num", v: 348.5, alt: [348.50, 348.4, 348.40], label: "Lap (m)" }],
    [{ t: "num", v: 28.3, alt: [28.27, 28.26], label: "Area (cm²)" }],
    [N14(270, "Bearing (°)")],
    [{ t: "choice", opts: ["²⁄₅", "⁸⁄₅", "²⁄₁₀"], v: 0, label: "Answer" }],
  ],
  activity: [
    {
      green: [[N14(6, "Faces")], [N14(10, "Edges")], [N14(6, "Vertices")]],
      yellow: [[N14(6, "Faces")], [N14(8, "Edges")], [N14(12, "Vertices")]],
      red: [[N14(15, "Edges")], [N14(6, "Vertices")], [N14(8, "Faces")]],
    },
    {
      green: [[{ t: "choice", opts: ["Triangle", "Rectangle", "Square", "Pentagon"], v: 0, label: "Shape" }], [N14(4, "Triangular faces")], [N14(5, "Faces")]],
      yellow: [[N14(6, "Rectangular faces")], [{ t: "choice", opts: ["Pentagons", "Rectangles", "Triangles", "Hexagons"], v: 0, label: "Shape" }], [N14(24, "Edges")]],
      red: [[N14(12, "Faces")], [{ t: "choice", opts: ["Pentagon", "Hexagon", "Heptagon", "Octagon"], v: 1, label: "Shape" }], [N14(12, "Edges")]],
    },
  ],
  problem: [[N14(15, "(a) Straws"), N14(10, "(b) Balls"), N14(3, "(c) Fewer straws")]],
  exitA: [[], []],
  exitB: [[], []],
};
