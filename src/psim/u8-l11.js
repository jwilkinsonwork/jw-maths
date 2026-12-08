// U8-L11: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const HM = (h) => { const H = Math.floor(h + 1e-9), m = Math.round((h - H) * 60); return `${H} hour${H === 1 ? "" : "s"}${m ? ` ${m} minutes` : ""}`; };
  S["gold-0"] = (v) => { const r = P.rng(v); let d, s, t; do { s = P.int(r, 6, 20) * 5; t = P.pick(r, [1.2, 1.5, 2.4, 2.5, 1.25, 0.75, 3.2, 1.8]); d = s * t; } while (d % 1);
    return { q: `A journey is ${d} km. What speed makes it take ${HM(t)}?`, a: `${HM(t)} = ${t} hours. ${d} ÷ ${t} = ${s} km/h`, parts: [P.num(s, "Speed (km/h)")], hint: "Write the time as a decimal number of hours first (24 minutes = 0.4 hours)." }; };
  S["gold-1"] = (v) => { const r = P.rng(v), toMs = r() < 0.6, k = P.pick(r, [18, 36, 54, 72, 90, 108, 126, 144]), ms = k / 3.6;
    return toMs ? { q: `Change ${k} km/h into m/s.`, a: `${k} km/h = ${k * 1000} m in 3600 s: ${k * 1000} ÷ 3600 = ${ms} m/s`, parts: [P.num(ms, "m/s")], hint: "1 km = 1000 m and 1 hour = 3600 seconds." }
      : { q: `Change ${ms} m/s into km/h.`, a: `${ms} × 3600 = ${P.f(ms * 3600)} m an hour = ${k} km/h`, parts: [P.num(k, "km/h")], hint: "Multiply by 3600 to get metres per hour, then divide by 1000." }; };
  S["gold-4"] = (v) => { const r = P.rng(v); let a, b, d, t; do { a = P.int(r, 6, 12) * 10; b = P.int(r, 6, 12) * 10; t = P.pick(r, [1, 1.5, 2, 2.5, 3]); d = (a + b) * t; } while (d > 600);
    const opp = r() < 0.7;
    if (opp) return { q: `Two trains start ${d} km apart and drive towards each other at ${a} km/h and ${b} km/h. When do they meet?`, a: `The gap closes at ${a + b} km/h: ${d} ÷ ${a + b} = ${t} hours`, parts: [P.num(t, "Hours")], hint: "Add the speeds to find how fast the gap closes." };
    const f = Math.max(a, b), s = Math.min(a, b); if (f === s) return S["gold-4"](v + 500); const gap = (f - s) * t;
    return { q: `A car at ${f} km/h chases a lorry at ${s} km/h that is ${gap} km ahead on the same road. When does the car catch up?`, a: `The gap closes at ${f} − ${s} = ${f - s} km/h: ${gap} ÷ ${f - s} = ${t} hours`, parts: [P.num(t, "Hours")], hint: "Subtract the speeds to find how fast the gap closes." }; };
  S["silver-0"] = (v) => { const r = P.rng(v); let s, t, d; do { s = P.int(r, 4, 16) * 5; t = P.pick(r, [1.5, 2.5, 1.25, 2.75, 3.5, 0.75, 1.75]); d = s * t; } while (d % 1);
    return { q: `A journey of ${d} km is done at ${s} km/h. Give the time in hours and minutes.`, a: `${d} ÷ ${s} = ${t} hours = ${HM(t)}`, parts: [P.num(Math.floor(t), "Hours"), P.num(Math.round((t % 1) * 60), "Minutes")], hint: "Find the time in hours as a decimal, then change the decimal part into minutes (× 60)." }; };
  S["silver-1"] = (v) => { const r = P.rng(v), s = P.int(r, 3, 12) * 10, t = P.pick(r, [2, 3, 4, 5, 1.5, 2.5]), d = s * t, m = P.pick(r, [2, 2, 3, 4]);
    return { q: `A journey of ${d} km takes ${t} hours. The speed ${m === 2 ? "doubles" : `is multiplied by ${m}`}. What is the new time?`, a: `Speed and time are inversely proportional: ${t} ÷ ${m} = ${P.f(P.r(t / m, 4))} hours`, parts: [P.num(P.r(t / m, 4), "New time (hours)", { alt: [t / m] })], hint: "For a fixed distance, speed × time stays the same." }; };
  return S; })();
