// Y7-U1-L1: how each question is checked in student mode. Numbers can be typed with or without commas. (Practice and exit tickets are written.)
const NY11 = (v, label) => ({ t: "num", v, label });
const CHECKS = {
  doNow: [[NY11(700000, "Value")], [NY11(49000, "Rounded")], [NY11(7074, "Answer")], [NY11(70, "Answer")]],
  activity: [
    {
      green: [[NY11(40, "Value")], [NY11(236, "Number")], [NY11(10, "How many")], [NY11(7000, "Value")], [NY11(5209, "Number")]],
      yellow: [[NY11(6000, "Value")], [NY11(3407, "Number")], [NY11(8000, "Thousands"), NY11(0, "Hundreds"), NY11(30, "Tens"), NY11(6, "Ones")], [NY11(7, "Digit")], [NY11(100, "Times greater")]],
      red: [[NY11(8520, "Largest")], [NY11(2058, "Smallest")], [{ t: "yn", v: false, label: "Right?" }, NY11(100, "How many times")], [NY11(2000, "10 times")], [NY11(5203, "Number")]],
    },
    {
      green: [[NY11(13, "Ones")], [NY11(345, "Number")], [NY11(12, "Tens")], [NY11(75, "Number")], [NY11(6, "Tens")]],
      yellow: [[NY11(569, "Number")], [NY11(12, "Hundreds")], [NY11(14, "Tens"), NY11(3, "Ones")], [NY11(4300, "Number")], [{ t: "choice", opts: ["6 thousands, 10 hundreds, 4 tens, 2 ones", "6 thousands, 14 hundreds, 2 ones"], v: 0, label: "Same as 7,042" }]],
      red: [[NY11(234, "Tens")], [NY11(1002, "Number")], [NY11(100, "Tens")], [NY11(5504, "Number")], [NY11(225, "Answer")]],
    },
  ],
  problem: [[NY11(23, "(a) Notes and coins"), { t: "yn", v: false, label: "(b) Possible?" }]],
  exitA: [[], []],
  exitB: [[], []],
};
