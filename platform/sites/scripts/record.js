// npm run record: asks the real server, on the made-up school, everything the staff site asks for, and keeps the answers in
// testing/answers.json for the testing site. Run it when an answer changes: test/server.test.js fails until it's done.
import { writeFileSync } from "node:fs";
import { answers, school, RECORDED } from "./school.js";

const t = await school(RECORDED, () => RECORDED + 2 * 864e5);
try {
  const file = new URL("../testing/answers.json", import.meta.url), said = JSON.stringify(await answers(t, RECORDED), null, 1);
  writeFileSync(file, said + "\n");
  console.log(`Kept ${(said.length / 1024).toFixed(0)} KB in testing/answers.json`);
} finally { await t.stop(); }
process.exit(0);
