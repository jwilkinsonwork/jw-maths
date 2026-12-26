// The deployable code end to end, on the emulators: index.js run by the Firebase functions emulator, behind the
// hosting emulator's rewrites (firebase.json), with the Auth emulator and a fresh local database, and the test page
// driven in a browser (Playwright's Chromium). `npm run smoke`.
// The secrets the functions read come from .secret.local (git-ignored), written here for the local test database
// only and removed afterwards.
import { spawnSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setupDb } from "../../db/test/helpers.js";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SECRETS = path.join(ROOT, ".secret.local");
const data = await setupDb();
const login = (user) => {
  const u = new URL(data.url);
  u.username = user;
  u.password = "local-test-only"; // platform/db's local test logins; never a real database
  return u.toString();
};
let status = 1;
try {
  writeFileSync(SECRETS, `APP_DATABASE_URL=${login("platform_test_app")}\nCOMPANY_DATABASE_URL=${login("platform_test_company")}\n`);
  const r = spawnSync("npx", ["firebase", "emulators:exec", "--config", "firebase.json", "--project", "demo-succeeded",
    "--only", "auth,functions,hosting,storage,database", "node --test --test-concurrency=1 test/smoke-run.js"],
  { cwd: ROOT, stdio: "inherit", env: { ...process.env, SMOKE_DATABASE_URL: data.url,
    // the live database our rules are loaded into (left alone, the functions emulator names another, which has none)
    LIVE_DATABASE_URL: "http://127.0.0.1:9000?ns=demo-succeeded-default-rtdb" } });
  status = r.status ?? 1;
} finally {
  rmSync(SECRETS, { force: true });
  await data.teardown();
}
process.exit(status);
