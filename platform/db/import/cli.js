// Import one school's export from today's Google Sheet into the platform database.
//
//   IMPORT_APP_URL=postgres://<login in platform_app>@host/db \
//   IMPORT_COMPANY_URL=postgres://<login in platform_company>@host/db \
//   node import/cli.js --school s1 --export "SucceedEd export 2026-12-21.zip" \
//     [--properties properties.json] [--handin-log "Hand-in log.csv"] [--config import.config.json] \
//     [--new-school-name "Name"] [--company-user <id or email>] [--dry-run] [--report-dir import-reports]
//     [--brake-override "reason"]   (lets a run past the brake on purpose, e.g. retiring a feature; the reason is recorded)
//
// Writes a report (JSON and text) to --report-dir. Exit code 0: saved (or a dry run that passed); 1: stopped.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import pg from "pg";
import { runImport } from "./importer.js";
import { reportText } from "./report.js";

const { values: a } = parseArgs({
  options: {
    school: { type: "string" }, export: { type: "string" }, properties: { type: "string" }, "handin-log": { type: "string" },
    config: { type: "string" }, "new-school-name": { type: "string" }, "company-user": { type: "string" },
    "dry-run": { type: "boolean", default: false }, "report-dir": { type: "string", default: "import-reports" }, "brake-override": { type: "string" },
  },
});
if (!a.school || !a.export) {
  console.error("Usage: node import/cli.js --school <id> --export <zip> [--properties <json>] [--handin-log <csv>] [--config <json>] [--new-school-name <name>] [--company-user <id|email>] [--dry-run] [--brake-override <reason>]");
  process.exit(2);
}
if (!process.env.IMPORT_APP_URL || !process.env.IMPORT_COMPANY_URL) {
  console.error("Set IMPORT_APP_URL (a login in platform_app) and IMPORT_COMPANY_URL (a login in platform_company).");
  process.exit(2);
}
const app = new pg.Client({ connectionString: process.env.IMPORT_APP_URL });
const company = new pg.Client({ connectionString: process.env.IMPORT_COMPANY_URL });
await app.connect();
await company.connect();
let report;
try {
  report = await runImport({
    app, company, school: a.school,
    exportBuf: readFileSync(a.export),
    propertiesBuf: a.properties ? readFileSync(a.properties) : null,
    handinLogBuf: a["handin-log"] ? readFileSync(a["handin-log"]) : null,
    config: a.config ? JSON.parse(readFileSync(a.config, "utf8")) : {},
    newSchoolName: a["new-school-name"] || null, companyUser: a["company-user"] || null, dryRun: a["dry-run"],
    brakeOverride: a["brake-override"] === undefined ? null : a["brake-override"],
  });
} catch (e) {
  report = e.report;
  console.error(e.message);
} finally {
  await app.end();
  await company.end();
}
if (report) {
  mkdirSync(a["report-dir"], { recursive: true });
  const base = join(a["report-dir"], `import-${a.school}-${report.startedAt.replace(/[:.]/g, "-")}`);
  writeFileSync(`${base}.json`, JSON.stringify(report, null, 2));
  writeFileSync(`${base}.txt`, reportText(report));
  process.stdout.write(reportText(report));
  console.log(`Report: ${base}.txt`);
}
process.exit(report && report.outcome !== "stopped" ? 0 : 1);
