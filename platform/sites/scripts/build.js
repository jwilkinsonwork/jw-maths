// npm run build: the three sites, into build/testing/ (staff, student, company), as ks-learn-dev serves them.
//   -- --accounts local      the real sign-in and server, on this computer (npm run local does it)
//   -- --accounts server     real Google and Microsoft sign-in, for when ks-learn-dev has the server
import { build } from "vite";
import { parseArgs } from "node:util";
import { siteConfig } from "../vite.config.js";

const { accounts } = parseArgs({ options: { accounts: { type: "string", default: "testing" } } }).values;
if (!["testing", "local", "server"].includes(accounts)) throw new Error(`--accounts is testing, local or server, not ${accounts}`);
const sites = ["staff", "student", "company"];
await Promise.all(sites.map((site) => build(siteConfig(site, { accounts }))));
console.log(`Built ${sites.join(", ")} into build/${accounts}/`);
