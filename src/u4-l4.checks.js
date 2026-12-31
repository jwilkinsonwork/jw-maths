// U4-L4: how each question is checked in student mode. Lattice points are typed as a list, like (1, 2), (2, 2); a rectangle is "from", the inequality, "to" for x and then for y. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const STRIP44 = ["< x <", "≤ x <", "< x ≤", "≤ x ≤", "< y <", "≤ y <", "< y ≤", "≤ y ≤"];
const N44 = (v, label, o = {}) => ({ t: "num", v, label, ...o });
const S44 = (a, f, b, pre = "") => [N44(a, pre + "From"), { t: "choice", opts: STRIP44, v: STRIP44.indexOf(f), label: pre + "Inequality" }, N44(b, pre + "To")];
const R44 = (x1, fx, x2, y1, fy, y2, pre = "") => [...S44(x1, fx, x2, pre), ...S44(y1, fy, y2, pre)];
const SET44 = (P) => ({ t: "coords", set: P, label: "Lattice points", ph: "e.g. (1, 2), (2, 2)" });
const YN44 = (v, label = "In the region?") => ({ t: "yn", v, label });
const CHECKS = {
  doNow: [[YN44(false)], [N44(6, "Smallest integer")], [N44(5, "x")], [{ t: "coords", rule: "x = 1", both: "y = 6", label: "Fourth vertex", ph: "(x, y)" }]],
  activity: [
    {
      green: [[YN44(false, "Lattice point?")], [YN44(false)], [N44(3, "How many")], [SET44([[0, 1], [0, 2], [1, 1], [1, 2]])], [N44(6, "How many")]],
      yellow: [[SET44([[3, 0], [4, 0]])], [N44(16, "How many")], [N44(12, "How many")], [{ t: "choice", opts: ["(2, 3)", "(3, 0)", "(1, 1)", "(0, 2)"], v: 2, label: "Point" }], [N44(10, "How many")]],
      red: [[N44(24, "How many")], [N44(2, "k")], [N44(15, "How many")], [N44(5, "a")], [N44(9, "How many")]],
    },
    {
      green: [R44(1, "≤ x ≤", 4, 0, "≤ y ≤", 2), R44(-3, "< x <", 0, -1, "< y <", 2), R44(0, "≤ x ≤", 3, 1, "≤ y ≤", 4), S44(1, "< x <", 6), S44(1, "≤ y ≤", 3)],
      yellow: [R44(-2, "< x <", 2, -1, "< y <", 3), R44(-1, "≤ x ≤", 0, 2, "≤ y ≤", 3), R44(-3, "≤ x ≤", 4, -2, "≤ y ≤", 2), R44(1, "≤ x ≤", 5, 1, "≤ y ≤", 5), R44(-2, "< x <", 3, -1, "< y <", 4)],
      red: [R44(1, "< x <", 4, 0, "< y <", 3), [N44(1, "a")], R44(0, "≤ x ≤", 2, 0, "≤ y ≤", 2), R44(-2, "≤ x ≤", 5, 1, "≤ y ≤", 4), R44(2, "≤ x ≤", 4, 1, "≤ y ≤", 3)],
    },
  ],
  problem: [[N44(35, "(a) Trees"), N44(20, "(b) Trees on the edge"), ...R44(1, "≤ x ≤", 5, 1, "≤ y ≤", 3, "(c) ")]],
  exitA: [[], []],
  exitB: [[], []],
};
