// Where a menu item or button leads while its screen isn't built. For the testing site only: see planned.js.
import { useState } from "preact/hooks";
import { Maths } from "../shared/maths.jsx";
import { useTitle } from "../shared/title.js";
import { screenAt } from "./address.js";
import { MarkAsTaught } from "./MarkAsTaught.jsx";
import { PLANNED } from "./planned.js";

export function NotBuilt({ at, classes, heading, now, changed }) {
  const { screen, id } = screenAt(at), p = screen && PLANNED[screen], cls = screen?.startsWith("class") && classes?.find((c) => c.id === id);
  const title = p ? `${p.title}${cls ? `: ${cls.name}` : ""}` : "There's no page here";
  useTitle(title);
  return (
    <div class="site-page ds-stack">
      <h1 class="ds-h1" tabIndex={-1} ref={heading}>{title}</h1>
      {p ? (
        <div class="ds-card ds-stack"><h2 class="ds-h2">Not built yet</h2><p class="ds-text">{p.next}</p><h3 class="ds-h3">What it will hold</h3><ul class="site-list">{p.holds.map((h) => <li key={h}>{h}</li>)}</ul></div>
      ) : <p class="ds-text">The address may be wrong, or the page may have moved.</p>}
      {screen === "class/teach" && cls?.next && <TryTaught key={cls.id} cls={cls} now={now} changed={changed} />}
      <div><a class="ds-btn" href="#/">Back to Home</a></div>
    </div>
  );
}

// "Mark as taught" is built before the live lesson it belongs to, so it can be tried here on the class's next lesson
function TryTaught({ cls, now, changed }) {
  const [lesson] = useState(cls.next); // as it was when the page opened: marking it moves the class on
  return (
    <section class="ds-card ds-stack" aria-labelledby="next"><div><span class="ds-muted">Next lesson</span><h2 class="ds-h2" id="next"><Maths text={lesson.name} /></h2></div>
      <MarkAsTaught cls={cls} lesson={lesson} now={now} changed={changed} />
      <p class="ds-muted">This part is built. Its place is the top of the live lesson, which isn't.</p></section>
  );
}
