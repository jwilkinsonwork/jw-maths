// Where a menu item or button leads while its screen isn't built. For the testing site only: see planned.js.
import { useTitle } from "../shared/title.js";
import { screenAt } from "./address.js";
import { PLANNED } from "./planned.js";

export function NotBuilt({ at, classes, heading }) {
  const { screen, id } = screenAt(at), p = screen && PLANNED[screen], cls = screen?.startsWith("class") && classes?.find((c) => c.id === id);
  const title = p ? `${p.title}${cls ? `: ${cls.name}` : ""}` : "There's no page here";
  useTitle(title);
  return (
    <div class="site-page ds-stack">
      <h1 class="ds-h1" tabIndex={-1} ref={heading}>{title}</h1>
      {p ? (
        <div class="ds-card ds-stack"><h2 class="ds-h2">Not built yet</h2><p class="ds-text">{p.next}</p><h3 class="ds-h3">What it will hold</h3><ul class="site-list">{p.holds.map((h) => <li key={h}>{h}</li>)}</ul></div>
      ) : <p class="ds-text">The address may be wrong, or the page may have moved.</p>}
      <div><a class="ds-btn" href="#/">Back to Home</a></div>
    </div>
  );
}
