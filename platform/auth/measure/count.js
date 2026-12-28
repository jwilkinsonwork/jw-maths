// A pass-through between the pages and the live database that counts what goes by: bytes and messages each way.
import net from "node:net";

export async function counter(target) {
  const n = { up: 0, down: 0, upMsgs: 0, downMsgs: 0 };
  // counts WebSocket messages, by reading only each frame's header
  const frames = (add) => {
    let skip = 0, held = Buffer.alloc(0), hello = true;
    return (b) => {
      held = held.length ? Buffer.concat([held, b]) : b;
      if (hello) { const i = held.indexOf("\r\n\r\n"); if (i < 0) return; held = held.subarray(i + 4); hello = false; }
      for (;;) {
        if (skip) { const k = Math.min(skip, held.length); held = held.subarray(k); skip -= k; if (skip) return; }
        if (held.length < 2) return;
        let len = held[1] & 127, at = 2;
        if (len === 126) { if (held.length < 4) return; len = held.readUInt16BE(2); at = 4; } else if (len === 127) { if (held.length < 10) return; len = Number(held.readBigUInt64BE(2)); at = 10; }
        if (held[1] & 128) at += 4;
        skip = at + len; add();
      }
    };
  };
  const server = net.createServer((c) => {
    const s = net.connect(target, "127.0.0.1"); c.setNoDelay(true); s.setNoDelay(true);
    const up = frames(() => n.upMsgs++), down = frames(() => n.downMsgs++);
    c.on("data", (b) => { n.up += b.length; up(b); s.write(b); }); s.on("data", (b) => { n.down += b.length; down(b); c.write(b); });
    const end = () => { c.destroy(); s.destroy(); }; for (const x of [c, s]) { x.on("error", end); x.on("close", end); }
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { port: server.address().port, now: () => ({ ...n }), stop: () => server.close() };
}
// the encryption on each message (TLS 1.3: 22 bytes), which Google bills and a real connection has
export const TLS = 22;
