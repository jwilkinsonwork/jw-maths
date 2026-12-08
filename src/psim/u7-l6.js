// U7-L6: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // a journey: steady, a stop, then steady again (hours and km)
  const J = (r) => { const t1 = P.int(r, 1, 2), v1 = P.int(r, 2, 6) * 5, s = P.pick(r, [0.5, 1, 1, 1.5, 2]), t3 = P.int(r, 1, 3), v3 = P.int(r, 2, 6) * 5;
    const d1 = t1 * v1, T = t1 + s + t3, D = d1 + v3 * t3; return { t1, v1, s, t3, v3, d1, T, D, txt: `(0, 0) → (${t1}, ${d1}) → (${P.f(t1 + s)}, ${d1}) → (${P.f(T)}, ${D})` }; };
  const H = (h) => h === 0.5 ? "30 minutes" : h === 1 ? "1 hour" : Number.isInteger(h) ? h + " hours" : `${Math.floor(h)} hour${Math.floor(h) > 1 ? "s" : ""} 30 minutes`;
  S["bronze-1"] = (v) => { const j = J(P.rng(v)); return { q: `A journey graph goes ${j.txt}, in hours and km. How long is the stop?`, a: `From ${j.t1} to ${P.f(j.t1 + j.s)} hours: ${H(j.s)}`, parts: [P.num(j.s * 60, "Minutes")], hint: "The stop is the flat section. Read the times at each end of it." }; };
  S["bronze-2"] = (v) => { const j = J(P.rng(v)); return { q: `A journey graph goes ${j.txt}, in hours and km. What is the speed in the first section?`, a: `${j.d1} ÷ ${j.t1} = ${j.v1} km/h`, parts: [P.num(j.v1, "Speed (km/h)")], hint: "Speed = distance ÷ time for that section." }; };
  S["silver-0"] = (v) => { const j = J(P.rng(v)); return { q: `A journey graph goes ${j.txt}, in hours and km. What is the speed in the last section?`, a: `${j.D - j.d1} ÷ ${j.t3} = ${j.v3} km/h`, parts: [P.num(j.v3, "Speed (km/h)")], hint: "Find the distance and the time for the last section only." }; };
  S["gold-0"] = (v) => { const r = P.rng(v); let j, A, stop; let n = 0;
    do { j = J(r); A = P.pick(r, [5, 8, 10, 12, 15, 20]); stop = j.D / A - j.t1 - j.t3; n++; } while ((stop <= 0 || stop > 3 || stop * 2 % 1 !== 0 || stop === j.s) && n < 400);
    if (stop <= 0 || stop * 2 % 1) { j = { txt: "(0, 0) → (2, 20) → (3, 20) → (4, 60)", t1: 2, t3: 1, D: 60, s: 1 }; A = 10; stop = 3; }
    return { q: `A journey graph goes ${j.txt}, in hours and km. How long should the stop have been to make the average speed for the whole journey ${A} km/h?`,
      a: `${j.D} ÷ ${A} = ${P.f(j.D / A)} hours in all. Moving takes ${j.t1 + j.t3} hours, so a ${H(stop)} stop`, parts: [P.num(stop * 60, "Stop (minutes)")], hint: "Average speed = total distance ÷ total time. Find the total time you'd need, then take off the moving time." }; };
  S["gold-1"] = (v) => { const r = P.rng(v); let j, ts, u, m, n = 0;
    do { j = J(r); ts = P.pick(r, [1, 2, j.t1]); u = P.int(r, 3, 10) * 5; m = null;
      // where the second traveller (from the start at time ts, speed u) meets the first
      if (u * (j.t1 + j.s - ts) >= j.d1 && ts < j.t1 + j.s) { const t = ts + j.d1 / u; if (t >= j.t1) m = { t, d: j.d1 }; }
      if (!m && u > j.v3) { const t = (j.d1 - j.v3 * (j.t1 + j.s) + u * ts) / (u - j.v3); if (t >= j.t1 + j.s && t <= j.T) m = { t, d: u * (t - ts) }; }
      n++; } while ((!m || (m.t * 4) % 1 || m.d % 1) && n < 300);
    if (!m || (m.t * 4) % 1) return { q: "A journey graph goes (0, 0) → (1, 20) → (3, 20) → (5, 60), in hours and km. A second traveller sets off from the start at 2 hours, at 40 km/h. When and where do they meet?", a: "After 2.5 hours, 20 km from the start", parts: [P.num(2.5, "Time (hours)"), P.num(20, "Distance from the start (km)")] };
    return { q: `A journey graph goes ${j.txt}, in hours and km. A second traveller sets off from the start at ${ts} hour${ts > 1 ? "s" : ""}, at ${u} km/h. When and where do they meet?`,
      a: `After ${P.f(m.t)} hours, ${P.f(m.d)} km from the start`, parts: [P.num(m.t, "Time (hours)"), P.num(m.d, "Distance from the start (km)")], hint: "Draw the second line from (" + ts + ", 0). They meet where the lines cross." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), n = P.int(r, 1, 4), eq = r() < 0.6, ret = r() < 0.3, what = P.pick(r, ["bus journey", "delivery van's round", "train journey"]);
    const good = `${n + 1} ${eq ? "equally steep" : "sloping"} sections with ${n} flat part${n > 1 ? "s" : ""} between${ret ? ", ending back at 0" : ""}`;
    const opts = P.shuffle(r, [good, `${n} sloping sections with ${n + 1} flat parts between${ret ? ", ending back at 0" : ""}`, `${n + 1} ${eq ? "equally steep" : "sloping"} sections with no flat parts${ret ? ", ending back at 0" : ""}`, `One straight line from (0, 0)${ret ? " back down to 0" : ""}`]);
    return { q: `Sketch the distance–time graph of a ${what} with ${n} stop${n > 1 ? "s" : ""}${eq ? ", at the same speed each time it moves" : ""}${ret ? ", which ends back where it started (show the distance from the start)" : ""}. Which describes your graph?`,
      a: good, parts: [P.choice(opts, good, "The graph")], hint: "Each stop is a flat part. Moving at the same speed means the same steepness." }; };
  return S; })();
