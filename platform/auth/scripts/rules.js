// Writes src/liveRules.js to database.rules.json, the file Firebase reads. Usage: npm run rules
import { writeFileSync } from "node:fs";
import { rules } from "../src/liveRules.js";

writeFileSync(new URL("../database.rules.json", import.meta.url), JSON.stringify({ rules }, null, 2) + "\n");
