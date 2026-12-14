// U1-L6: how each question is checked in student mode. (Practice and exit tickets are written: the student self-marks practice and the teacher marks the exit ticket.)
const N6 = (v, label) => ({ t: "num", v, label });
const YN6 = (yes, label) => ({ t: "choice", opts: ["Yes", "No"], v: yes ? 0 : 1, label: label || "Yes or no?" });
const CHECKS = {
  doNow: [
    [N6(34, "□"), N6(4, "− □n")],
    [N6(39, "Number")],
    [N6(45, "Cost (£)")],
    [N6(1700, "Answer")],
  ],
  activity: [
    {
      green: [[N6(13, "Dots in term 4")], [N6(3, "Dots added")], [N6(61, "Term 20")]],
      yellow: [[N6(61, "Term 12")], [N6(7, "□"), N6(4, "(n − 1) × □")], [N6(11, "Term")]],
      red: [[N6(7, "Term 1")], [N6(18, "Term"), N6(4, "Left over")], [N6(7, "Term")]],
    },
    {
      green: [[N6(4, "Groups")], [N6(2, "Extra dots")], [N6(92, "Term 30")]],
      yellow: [[N6(2, "4 × n +")], [N6(2, "5 × n −")], [N6(124, "Term 40"), YN6(true, "Do they agree?")]],
      red: [[YN6(true, "The same chain?")], [N6(38, "Term"), N6(151, "Dots")], [N6(3, "5n −")]],
    },
  ],
  problem: [[N6(61, "(a) Sticks"), N6(33, "(b) Squares"), YN6(false, "(c) Exactly 200?")]],
  exitA: [[], []],
  exitB: [[], []],
};
