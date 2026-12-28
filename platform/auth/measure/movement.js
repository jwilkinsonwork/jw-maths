// Which way of moving a thumbnail's page looks right: today's glide, dead reckoning, or playing back the path they took.
// `node measure/movement.js`. 30 students scrolling for 5 minutes, drawn 60 times a second, against where each really was.
import { scrolling } from "./writing.js";
import { glide, deadReckoning, replayed } from "./replay.js";

const SECONDS = 300, NET = 50, STEP = 1000 / 60, WAITS = [[1500, "thumbnails, an update every 1.5 s"], [250, "opened large, 4 a second"]];
const ways = (every) => ({ "today's glide": () => glide(), "dead reckoning": () => deadReckoning(every), "played back": () => replayed(every, every + 100) });
for (const [every, what] of WAITS) {
  console.log(`\n${what}`);
  for (const [name, make] of Object.entries(ways(every))) {
    let past = 0, pastBy = 0, wrongWay = 0, scrolls = 0, fastest = [], jumps = 0, far = 0, frames = 0;
    for (let s = 1; s <= 30; s++) {
      const real = scrolling(s, SECONDS), shown = make(), Y = [], lag = name === "played back" ? every + 100 + NET : NET; let next = (s * 137) % every, last = 0;
      for (let t = 0; t < SECONDS * 1000; t += STEP) {
        while (next + NET <= t) { const y = real(next); if (y !== last) { shown.got(y, (y - real(next - 100)) / 100, Array.from({ length: Math.round(every / 50) }, (_, k) => { const ago = every - 50 * (k + 1); return [ago, real(next - ago)]; }), next + NET); last = y; } next += every; }
        Y.push(shown.at(t));
      }
      const at = (t) => Y[Math.min(Y.length - 1, Math.max(0, Math.round(t / STEP)))];
      real.moves.forEach((m) => { if (Math.abs(m.d) < 60 || m.t + m.ms + 2400 > SECONDS * 1000) return; scrolls++;
        const end = m.y + m.d, dir = Math.sign(m.d); let most = 0, quick = 0;
        for (let t = m.t; t < m.t + m.ms + lag + every + 400; t += STEP) { most = Math.max(most, (at(t) - end) * dir); quick = Math.max(quick, Math.abs(at(t) - at(t - STEP)) / STEP); }
        if (most > 25) { past++; pastBy += most; } fastest.push(quick / (Math.abs(m.d) * 1.5 / m.ms)); });
      for (let t = 0; t < SECONDS * 1000; t += STEP) { frames++; if (Math.abs(at(t) - real(t)) > 100) far++; }
    }
    fastest.sort((a, b) => a - b);
    console.log(`  ${name}: went past where the student stopped, then came back, in ${Math.round((100 * past) / scrolls)}% of scrolls (by ${Math.round(pastBy / (past || 1))} px); moved ${fastest[fastest.length >> 1].toFixed(1)}x the student's own speed; more than 100 px from where they are now ${Math.round((100 * far) / frames)}% of the time`);
  }
}
