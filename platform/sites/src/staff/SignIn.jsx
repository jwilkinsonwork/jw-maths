// A plain sign-in page for the testing site. The one front door (Student, Staff, Parent) is step 7.
import { useState } from "preact/hooks";
import { about, signIn, ways } from "#accounts";
import { Icon } from "../shared/Icon.jsx";
import { Loading } from "../shared/Loading.jsx";
import { NAME } from "../shared/name.js";
import { useTitle } from "../shared/title.js";
import { REFUSED } from "./refused.js";

export function SignIn({ note }) {
  const [trying, setTrying] = useState(null), [refused, setRefused] = useState(null);
  useTitle("Staff sign-in");
  const go = async (id) => {
    if (trying) return;
    setTrying(id); setRefused(null);
    try { await signIn(id); } catch (e) { setRefused(REFUSED[e.reason] ?? "We couldn't sign you in. Try again, or ask your school admin."); setTrying(null); }
  };
  return (
    <main class="site-narrow">
      <div class="ds-card ds-stack">
        <div class="ds-side-brand" style="padding:0">{NAME}</div>
        <h1 class="ds-h1">Staff sign-in</h1>
        <p class="ds-text">{about}</p>
        {note && !refused && <div class="ds-msg ds-msg--info"><Icon name="info" /><span>{note}</span></div>}
        <div role="alert">{refused && <div class="ds-msg ds-msg--problem"><Icon name="triangleAlert" /><span>{refused}</span></div>}</div>
        {ways.map((w) => (
          <button key={w.id} type="button" class="ds-btn ds-btn--wide site-way" aria-disabled={trying ? "true" : undefined} onClick={() => go(w.id)}>
            <span><b>{w.label}</b>{w.detail && <span class="ds-muted">{w.detail}</span>}</span>{trying === w.id ? <Loading /> : <Icon name="arrowRight" />}
          </button>
        ))}
      </div>
    </main>
  );
}
