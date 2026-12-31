// Y7-U1-L4: how each question is checked in student mode. Numbers can be typed with or without commas. (Practice and exit tickets are written.)
const NY41 = (v, label = "Answer") => ({ t: "num", v, label });
const CHECKS = {
  doNow: [[NY41(0.04, "Value")], [NY41(6344)], [NY41(56)], [NY41(9)]],
  activity: [
    {
      green: [[NY41(340)], [NY41(26)], [NY41(5.8)], [NY41(750)], [NY41(36)]],
      yellow: [[NY41(65)], [NY41(40.8)], [NY41(0.09)], [NY41(0.03)], [NY41(0.527)]],
      red: [[NY41(0.34, "□")], [NY41(100, "□")], [{ t: "yn", v: false, label: "Right?" }, NY41(32)], [NY41(0.24, "£")], [NY41(70)]],
    },
    {
      green: [[NY41(690)], [NY41(7)], [NY41(480)], [NY41(80)], [NY41(5.4)]],
      yellow: [[NY41(224)], [NY41(1.08)], [NY41(0.7)], [NY41(1000)], [NY41(800)]],
      red: [[NY41(7, "□")], [{ t: "yn", v: false, label: "Right?" }, NY41(0.72)], [NY41(135, "£")], [NY41(10.81)], [NY41(210)]],
    },
  ],
  problem: [[NY41(87, "(a) £"), { t: "yn", v: false, label: "(b) Covered its costs?" }, NY41(13, "(b) £ more needed")]],
  exitA: [[], []],
  exitB: [[], []],
};
