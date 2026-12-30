// A small web server for the built sites, for the tests and `npm run local`. It serves them at the addresses Firebase Hosting
// does, and passes /api/ on to the server, if there is one, so the page and the server share one address as they will there.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".json": "application/json" };

/** dir: what's served at /. api: the server's address, or null. extra: { path: what to answer } for the tests. -> { url, stop } */
export async function serve(dir, { api = null, port = 0, extra = {} } = {}) {
  const root = path.resolve(dir);
  const server = http.createServer(async (req, res) => {
    const at = new URL(req.url, "http://localhost").pathname;
    if (at in extra) { res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify(extra[at])); }
    if (api && at.startsWith("/api/")) {
      return void req.pipe(http.request(`${api}${req.url}`, { method: req.method, headers: req.headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); }).on("error", () => { res.statusCode = 502; res.end("{}"); }));
    }
    const file = path.join(root, at.endsWith("/") ? `${at}index.html` : at);
    try {
      if (!file.startsWith(root + path.sep)) throw new Error("outside");
      const body = await readFile(file);
      res.setHeader("Content-Type", TYPES[path.extname(file)] ?? "application/octet-stream");
      res.end(body);
    } catch { res.statusCode = 404; res.end("Not found"); }
  });
  await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => new Promise((ok) => { server.close(ok); server.closeAllConnections(); }) };
}
