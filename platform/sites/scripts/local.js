// npm run local: the staff site with the real sign-in and server, on this computer, with the made-up school.
import { fileURLToPath } from "node:url";
import { school } from "./school.js";
import { serve } from "./serve.js";
import { monday } from "../src/shared/time.js";

const t = await school(monday(Date.now())), site = await serve(fileURLToPath(new URL("../build/local", import.meta.url)), { api: t.url, port: 5300 });
console.log(`\nThe staff site is at ${site.url}/staff/ (Ctrl and C to stop)\n`);
process.once("SIGINT", async () => { await site.stop(); await t.stop(); process.exit(0); });
