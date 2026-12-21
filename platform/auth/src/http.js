// Small helpers shared by the HTTP functions (Cloud Functions gives Express-style req and res).

export function send(res, status, body, headers = {}) {
  res.status(status);
  res.set({ "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  res.send(JSON.stringify(body));
}

export function bodyOf(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  try {
    return JSON.parse(String(req.body || "{}"));
  } catch {
    return {};
  }
}

export function bearer(req) {
  const m = /^Bearer ([A-Za-z0-9._-]+)$/.exec(String(req.headers?.authorization || ""));
  return m ? m[1] : null;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
