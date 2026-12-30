import { NAME } from "./name.js";

/** A site that isn't built yet: it has its address, the design system and nothing else. */
export const Shell = ({ title, next }) => (
  <main class="site-narrow"><div class="ds-card ds-stack"><div class="ds-side-brand" style="padding:0">{NAME}</div><h1 class="ds-h1">{title}</h1><p class="ds-text">{next}</p></div></main>
);
