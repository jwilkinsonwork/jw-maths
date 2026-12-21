// Who is asking, as far as limits are concerned: the network address the server saw, and the browser's device id.
import { isIP } from "node:net";
import { randomBytes } from "node:crypto";

// The client's network address. Google's front end appends the address it saw to X-Forwarded-For, so the trusted
// value is the one `hops` places from the end (hops = how many trusted proxies append; 1 for Cloud Run directly).
// Anything a client writes into the header itself sits further left and is never used.
// IPv6 addresses are cut to their /64 (one home or school network); IPv4 addresses are used whole.
export function clientNetwork(req, hops = 1) {
  const list = String(req.headers?.["x-forwarded-for"] || "").split(",").map((s) => s.trim()).filter(Boolean);
  const raw = hops > 0 && list.length >= hops ? list[list.length - hops] : String(req.socket?.remoteAddress || "");
  return networkOf(raw);
}

export function networkOf(raw) {
  let ip = String(raw || "").trim().replace(/^\[|\]$/g, "");
  if (/^::ffff:\d+\.\d+\.\d+\.\d+$/i.test(ip)) ip = ip.slice(7); // IPv4 written as IPv6
  const kind = isIP(ip);
  if (kind === 4) return ip;
  if (kind === 6) return `${expand6(ip).slice(0, 4).join(":")}::/64`;
  return "unknown";
}

function expand6(ip) {
  const [head, tail] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [];
  const t = tail !== undefined && tail !== "" ? tail.split(":") : [];
  const fill = tail === undefined ? [] : Array(8 - h.length - t.length).fill("0");
  return [...h, ...fill, ...t].map((x) => x.replace(/^0+(?=.)/, ""));
}

// A device id: random, kept by the browser, sent with each code sign-in. It only counts tries; it proves nothing,
// so a guesser who throws it away gets a new one (the network limits are the backstop).
export const DEVICE_RE = /^[A-Za-z0-9_-]{16,64}$/;
export const newDevice = () => randomBytes(18).toString("base64url");
export const validDevice = (d) => typeof d === "string" && DEVICE_RE.test(d);
