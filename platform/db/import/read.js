// Reading the inputs: the Export zip (one CSV per tab), the optional properties.json and the optional Hand-in log CSV.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";

// CSV as Code.gs's Export writes it: comma-separated, a cell is quoted when it holds a comma, a quote or a line break,
// and a quote inside is doubled. Rows end with \n (\r\n is accepted too).
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", i = 0, quoted = false;
  if (text.charCodeAt(0) === 0xfeff) i = 1; // a byte-order mark from a spreadsheet program
  for (; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || (ch === "\r" && text[i + 1] === "\n")) {
      if (ch === "\r") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (quoted) throw new Error("a quoted cell is never closed");
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// The Export zip -> { sha256, tabs: { "Tab name": { header: [...], rows: [[...], ...] } } }
// A file's tab name is its name without ".csv" (Code.gs replaces \ / : * ? " < > | with _ ; no tab it writes has those).
export function readExport(buf) {
  const files = unzipSync(new Uint8Array(buf));
  const tabs = {};
  for (const [path, bytes] of Object.entries(files)) {
    if (path.endsWith("/")) continue;
    const base = path.split("/").pop();
    if (!/\.csv$/i.test(base)) throw new Error(`The export holds a file that isn't a CSV: ${base}`);
    const name = base.replace(/\.csv$/i, "");
    if (tabs[name]) throw new Error(`The export holds two files for the tab "${name}"`);
    let rows;
    try { rows = parseCsv(strFromU8(bytes)); } catch (e) { throw new Error(`${base}: ${e.message}`); }
    const header = rows.length ? rows[0] : [];
    tabs[name] = { header, rows: rows.slice(1) };
  }
  return { sha256: sha256(buf), tabs };
}

export function readExportFile(path) {
  return readExport(readFileSync(path));
}

// properties.json: the school's script properties, each the value Code.gs keeps (parsed JSON, or the JSON text itself).
// It must never hold staff key hashes.
const HASH_KEYS = ["s", "h"];
export function readProperties(buf) {
  let raw;
  try { raw = JSON.parse(Buffer.from(buf).toString("utf8")); } catch (e) { throw new Error(`properties.json isn't readable JSON: ${e.message}`); }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("properties.json must be one JSON object");
  const secret = Object.keys(raw).filter((k) => /KEY|SECRET|TOKEN|PASS/i.test(k));
  if (secret.length) throw new Error(`properties.json holds ${secret.join(", ")}. Remove it: keys and secrets are never imported.`);
  const props = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && k !== "OWNER_USER") {
      try { props[k] = JSON.parse(v); } catch { props[k] = v; }
    } else props[k] = v;
  }
  const accounts = Array.isArray(props.ACCOUNTS) ? props.ACCOUNTS : [];
  for (const a of accounts) {
    if (a && typeof a === "object" && HASH_KEYS.some((h) => Object.prototype.hasOwnProperty.call(a, h))) {
      throw new Error("properties.json holds staff key hashes (\"s\" and \"h\" in ACCOUNTS). Remove them: staff keys are never imported.");
    }
  }
  return { sha256: sha256(buf), props };
}

// the older Hand-in log, saved as a CSV
export function readHandinLog(buf) {
  const rows = parseCsv(Buffer.from(buf).toString("utf8"));
  return { sha256: sha256(buf), header: rows.length ? rows[0] : [], rows: rows.slice(1) };
}
