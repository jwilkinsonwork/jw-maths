// U10-L1: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  const NM = ["Ali", "Bea", "Cal", "Dev", "Eve", "Flo", "Gus", "Hal", "Ivy", "Jo"];
  // phone use (hours) against sleep (hours): negative trend
  const PH = (r) => { const n = 6, names = P.shuffle(r, NM).slice(0, n), ph = P.shuffle(r, [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]).slice(0, n); let sl; do { sl = ph.map((p) => Math.round(10.5 - p + P.int(r, -1, 1) * 0.5)); } while (new Set(ph).size < n || sl.some((x) => x < 4));
    return { names, ph, sl, txt: names.map((nm, i) => `${nm}: phone ${P.f(ph[i])} h, sleep ${sl[i]} h`).join("; ") }; };
  S["bronze-1"] = (v) => { const r = P.rng(v), t = PH(r), i = P.int(r, 0, 5); return { q: `A table: ${t.txt}. How many hours does ${t.names[i]} sleep?`, a: `${t.sl[i]} hours`, parts: [P.num(t.sl[i], "Hours")], hint: "Find the name, then read across." }; };
  S["bronze-4"] = (v) => { const t = PH(P.rng(v)), i = t.ph.indexOf(Math.max(...t.ph)); return { q: `A table: ${t.txt}. Who uses their phone the most? How long do they sleep?`, a: `${t.names[i]}: ${t.sl[i]} hours`, parts: [P.choice(t.names, i, "Who"), P.num(t.sl[i], "Sleep (hours)")], hint: "Find the biggest phone time first." }; };
  S["silver-0"] = (v) => { const r = P.rng(v), t = PH(r), a = P.pick(r, [2, 2.5, 3]), b = P.pick(r, [7, 8]), k = t.names.filter((_, i) => t.ph[i] > a && t.sl[i] < b);
    return { q: `A table: ${t.txt}. How many students use their phone for more than ${a} hours a day and sleep for less than ${b} hours?`, a: `${k.length}${k.length ? ` (${k.join(", ")})` : ""}`, parts: [P.num(k.length, "Students")], hint: "Check both conditions for each student." }; };
  S["silver-1"] = (v) => { const t = PH(P.rng(v)); return { q: `A table: ${t.txt}. As phone use goes up, what tends to happen to sleep?`, a: "It tends to go down", parts: [P.choice(["It goes up", "It goes down", "It stays the same"], 1, "Sleep")], hint: "Compare the students with the most and least phone use." }; };
  S["gold-4"] = (v) => { const r = P.rng(v), t = PH(r), x = P.pick(r, [6, 7, 0.5]); const hi = x > 5;
    return { q: `A table: ${t.txt}. A new student uses their phone for ${P.f(x)} hours a day. Suggest how long they sleep, and explain.`, a: hi ? "Fewer hours than anyone in the table, e.g. about 4–5 hours: sleep tends to go down as phone use goes up (but it's outside the data, so it's only a guess)" : "More than anyone in the table, e.g. about 10 hours: less phone use tends to go with more sleep",
      parts: [P.choice(["Less sleep than the others", "More sleep than the others", "About the same as the others"], hi ? 0 : 1, "Probably")], hint: "Follow the pattern in the table." }; };
  // umbrellas sold against rain and temperature, by day
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const UM = (r) => { const rain = P.shuffle(r, [0, 2, 5, 8, 12, 15, 20]).slice(0, 5); const um = rain.map((x) => 5 + 3 * x + P.int(r, -2, 2)), tmp = rain.map((x) => 20 - Math.round(x / 2) + P.int(r, -1, 1)); return { rain, um, tmp, txt: DAYS.map((d, i) => `${d}: rain ${rain[i]} mm, ${tmp[i]} °C, ${um[i]} umbrellas`).join("; ") }; };
  S["bronze-3"] = (v) => { const r = P.rng(v), u = UM(r), i = P.int(r, 0, 4); return { q: `A table: ${u.txt}. How many umbrellas were sold on ${DAYS[i]}?`, a: `${u.um[i]}`, parts: [P.num(u.um[i], "Umbrellas")], hint: "Find the day, then read across." }; };
  S["silver-3"] = (v) => { const u = UM(P.rng(v)), i = u.rain.indexOf(Math.max(...u.rain)); return { q: `A table: ${u.txt}. On the day with the most rain, what was the temperature?`, a: `${DAYS[i]}: ${u.tmp[i]} °C`, parts: [P.num(u.tmp[i], "Temperature (°C)")], hint: "Find the most rain first." }; };
  S["gold-2"] = (v) => { const r = P.rng(v), u = UM(r), p = P.int(r, 4, 9), w = u.rain.indexOf(Math.max(...u.rain)), d = u.rain.indexOf(Math.min(...u.rain)), diff = (u.um[w] - u.um[d]) * p;
    return { q: `A table: ${u.txt}. Umbrellas cost £${p}. How much more did the shop take on the wettest day than on the driest day?`, a: `(${u.um[w]} − ${u.um[d]}) × ${p} = £${diff}`, parts: [P.num(diff, "£")], hint: "Find the wettest and driest days first." }; };
  S["gold-0"] = (v) => { const u = UM(P.rng(v)); return { q: `A table: ${u.txt}. Describe how umbrella sales relate to rain, and to temperature.`, a: "More rain, more umbrellas; warmer, fewer umbrellas",
    parts: [P.choice(["More rain, more umbrellas", "More rain, fewer umbrellas", "No pattern"], 0, "Rain"), P.choice(["Warmer, more umbrellas", "Warmer, fewer umbrellas", "No pattern"], 1, "Temperature")], hint: "Look at the wettest and driest days, then the warmest and coldest." }; };
  return S; })();
