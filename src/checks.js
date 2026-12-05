// How each question is checked in student mode.
// Types: yn (yes/no), num (number or fraction), eq (equation of a line), choice, coords (points that satisfy a rule), text.
// A question with no entry is self-marked against the model answer.
const CHECKS = {
  doNow: [
    [{ t: "yn", v: true }],
    [{ t: "num", v: 3, label: "Gradient" }],
    [{ t: "text", v: ["x>-2", "-2<x"], label: "Inequality" }],
    [{ t: "num", v: 24 }],
  ],
  activity: [
    // Part 1: parallel lines
    {
      green: [
        [{ t: "yn", v: true }],
        [{ t: "num", v: 2, label: "Gradient of B" }, { t: "yn", v: true, label: "Parallel?" }],
        [{ t: "num", v: 4, label: "Gradient" }, { t: "yn", v: true, label: "Parallel?" }],
      ],
      yellow: [
        [{ t: "choice", opts: ["y = 2x + 7 and y = 7x + 2", "y = 2x + 7 and y = 2x − 1", "y = 7x + 2 and y = 2x − 1"], v: 1 }],
        [{ t: "num", v: 3, label: "Gradient of B" }, { t: "yn", v: false, label: "Parallel?" }],
        [{ t: "num", v: 0.5, label: "Gradient of P" }, { t: "num", v: 0.5, label: "Gradient of Q" }, { t: "yn", v: true, label: "Parallel?" }],
      ],
      red: [
        [{ t: "eq", v: "y = -3x + 1", label: "Equation" }],
        [{ t: "num", v: 3, label: "Gradient of A" }, { t: "num", v: 3, label: "Gradient of B" }, { t: "yn", v: true, label: "Parallel?" }],
        [{ t: "choice", opts: ["Yes, they are parallel", "No, they cross", "They are the same line"], v: 2 }],
      ],
    },
    // Part 2: perpendicular gradients
    {
      green: [
        [{ t: "num", v: -0.5, label: "Perpendicular gradient" }],
        [{ t: "num", v: -1, label: "4 × (−¼)" }, { t: "yn", v: true, label: "Perpendicular?" }],
        [{ t: "num", v: 4 / 3, label: "Step 1: flip it" }, { t: "num", v: -4 / 3, label: "Step 2: change the sign" }],
      ],
      yellow: [
        [{ t: "num", v: 1.5, label: "Perpendicular gradient" }],
        [{ t: "yn", v: true }],
        [{ t: "num", v: -2, label: "Gradient of B" }, { t: "yn", v: false, label: "Perpendicular?" }],
      ],
      red: [
        [{ t: "num", v: 2, label: "Gradient of A" }, { t: "num", v: -2 / 3, label: "Gradient of B" }, { t: "yn", v: false, label: "Perpendicular?" }],
        [{ t: "eq", v: "y = -1/4x + 3", label: "Equation" }],
        [{ t: "num", v: -1.5, label: "Gradient of B" }, { t: "num", v: 2 / 3, label: "Gradient of C" }, { t: "choice", opts: ["Parallel", "Perpendicular", "Neither"], v: 0, label: "A and C are" }],
      ],
    },
  ],
  problem: [[{ t: "choice", opts: ["Yes, Sam is right", "No, Sam is wrong"], v: 1, label: "Is Sam right?" }, { t: "coords", rule: "2x + y = 6", min: 1, exclude: [[2, 2]], label: "A better end point" }]],
  exitA: [
    [{ t: "num", v: 2, label: "Gradient of B" }, { t: "yn", v: true, label: "Parallel?" }],
    [{ t: "num", v: -1 / 3, label: "Gradient of B" }, { t: "choice", opts: ["Parallel", "Perpendicular", "Neither"], v: 1, label: "A and B are" }],
  ],
  exitB: [
    [{ t: "num", v: -3, label: "Gradient of B" }, { t: "yn", v: true, label: "Parallel?" }],
    [{ t: "num", v: 1 / 2, label: "Gradient of B" }, { t: "choice", opts: ["Parallel", "Perpendicular", "Neither"], v: 1, label: "A and B are" }],
  ],
};

// Practice pairs for tiered practice (a in ink, b in blue), matching the help card.
const PRACTICE_PAIRS = [
  { a: { m: 2, c: 1 }, b: { m: 2, c: -3 } },
  { a: { m: 2, c: 0 }, b: { m: -0.5, c: 2 } },
  { a: { m: 1, c: 1 }, b: { m: -1, c: 3 } },
  { a: { m: 3, c: -1 }, b: { m: -3, c: 2 } },
  { a: { m: 2 / 3, c: -1 }, b: { m: -1.5, c: 2 } },
  { a: { m: 0, c: 3 }, b: { vx: -2 } },
];
