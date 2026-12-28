// Drawing writing that arrives in pieces, for the measurements. Pen strokes are played back at the pace they were written, a
// fixed time behind (at least the wait between sends, or it comes out in bursts), and never guessed. Only the new part of a
// line is drawn on each frame, so a full page costs nothing more.
export function strokes(draw, ctx, scale, behind) { // draw: today's PEN.draw
  const waiting = []; let off = null;
  return {
    // pieces: [{ c, w, pts: [x, y, q, t, ...], from }], t on the writer's clock; newest: the time they were sent, on the same clock
    add(pieces, newest, now) {
      if (off === null || now - newest + behind > off) off = now - newest + behind; // came late: everything after it waits the same
      for (const p of pieces) waiting.push({ ...p, at: p.from || 0 });
    },
    frame(now) { // -> true while there's more to come
      for (let k = 0; k < waiting.length; k++) {
        const p = waiting[k], N = p.pts.length / 4; let m = p.at;
        while (m < N && p.pts[4 * m + 3] + off <= now) m++;
        if (m === p.at) break; // the next one hasn't started
        const s = { c: p.c, w: p.w, p: [], q: [] };
        for (let i = Math.max(0, p.at - 2); i < m; i++) { s.p.push(p.pts[4 * i], p.pts[4 * i + 1]); s.q.push(p.pts[4 * i + 2]); }
        draw(ctx, s, scale); p.at = m;
        if (m < N) break;
      }
      while (waiting.length && waiting[0].at >= waiting[0].pts.length / 4) waiting.shift();
      return waiting.length > 0;
    },
  };
}

// Where a scrolling page is shown between updates. Three ways, each: got(y, speed, path, now), then at(now).
export function glide(ms = 160) { // today's: ease from where it's shown to where they are
  let from = 0, to = 0, t0 = -1e9; const at = (now) => { const u = Math.min(1, Math.max(0, (now - t0) / ms)); return from + (to - from) * (1 - (1 - u) ** 3); };
  return { got(y, v, path, now) { from = at(now); to = y; t0 = now; }, at };
}
export function deadReckoning(every, { ease = 300, most = 400 } = {}) { // carry on at the last speed, slowing to a stop, then ease to the real place
  let y0 = 0, v0 = 0, t0 = -1e9, gap = 0; const guess = (now) => { const t = Math.min(Math.min(every, most), now - t0); return y0 + v0 * (t - (t * t) / (2 * Math.min(every, most))); };
  const at = (now) => guess(now) + gap * Math.max(0, 1 - (now - t0) / ease) ** 3;
  return { got(y, v, path, now) { const shown = at(now); y0 = y; v0 = v; t0 = now; gap = shown - y; }, at };
}
export function replayed(every, behind) { // play back the path they took, a fixed time behind
  const P = [[-1e9, 0]];
  return { got(y, v, path, now) { path.forEach(([ago, yy]) => P.push([now - ago + behind, yy])); while (P.length > 200) P.shift(); },
    at(now) { let i = P.length - 1; while (i > 0 && P[i][0] > now) i--; const a = P[i], b = P[i + 1]; if (!b) return a[1]; const u = Math.min(1, Math.max(0, (now - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; } };
}
