// Y7-U1-L3: how each question is checked in student mode. Numbers can be typed with or without commas; 85.2 and 85.20 are both accepted. (Practice and exit tickets are written.)
const NY31 = (v, label = "Answer") => ({ t: "num", v, label });
const CHECKS = {
  doNow: [[NY31(2536)], [NY31(532, "Number")], [NY31(0.7, "Decimal")], [NY31(3600)]],
  activity: [
    {
      green: [[NY31(0.6, "Value")], [NY31(2.47, "Number")], [NY31(10, "How many")], [NY31(0.05, "Value")], [NY31(7.03, "Decimal")]],
      yellow: [[NY31(0.009, "Value")], [NY31(23.057, "Decimal")], [NY31(6, "Ones"), NY31(0, "Tenths"), NY31(0.09, "Hundredths"), NY31(0.004, "Thousandths")], [NY31(7, "Digit")], [NY31(100, "Times greater")]],
      red: [[NY31(85.2, "Largest")], [{ t: "yn", v: false, label: "Right?" }, NY31(70, "Hundredths")], [NY31(4.62, "Number")], [NY31(0.6, "10 times")], [NY31(430, "Hundredths")]],
    },
    {
      green: [[NY31(5.9)], [NY31(1, "Ones"), NY31(3, "Tenths")], [NY31(7.5)], [NY31(7.83)], [NY31(5.2)]],
      yellow: [[NY31(10.55)], [NY31(19.98)], [NY31(3.77)], [NY31(4.63)], [NY31(3.52)]],
      red: [[NY31(6, "Digit")], [NY31(17.98)], [NY31(1.55, "m")], [NY31(5.63)], [NY31(7.05)]],
    },
  ],
  problem: [[NY31(52.3, "(a) Seconds"), { t: "yn", v: true, label: "(b) Beat the record?" }, NY31(0.3, "(b) By how many seconds")]],
  exitA: [[], []],
  exitB: [[], []],
};
