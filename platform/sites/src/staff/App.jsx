// The staff site: who's signed in, which screen they're on, and what the menu and Home share.
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ask, signOut, watch } from "#accounts";
import { Home } from "./Home.jsx";
import { Menu } from "./Menu.jsx";
import { NotBuilt } from "./NotBuilt.jsx";
import { REFUSED } from "./refused.js";
import { SignIn } from "./SignIn.jsx";

const STALE = 2 * 60e3; // Home gets the newest when you come back to it after this long, as today's counts do
// every screen has its own address, after the #: /staff/#/class/…
const address = () => location.hash.replace(/^#\/?/, "").replace(/\/$/, "");

export function App() {
  const [inside, setInside] = useState(null), [note, setNote] = useState("");
  useEffect(() => { watch((yes) => { setInside(yes); if (yes) setNote(""); }); }, []);
  if (inside === null) return <main class="site-narrow"><div class="ds-loading" role="status">Loading</div></main>;
  return inside ? <Inside out={(why) => { setNote(why); signOut(); }} /> : <SignIn note={note} />;
}

function Inside({ out }) {
  const [at, setAt] = useState(address), [me, setMe] = useState(null), [home, setHome] = useState(null), [failed, setFailed] = useState(false), [now, setNow] = useState(Date.now);
  const got = useRef(0), asking = useRef(false), heading = useRef(), first = useRef(true);

  const load = async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      const [who, all] = await Promise.all([me ?? ask("/me"), ask("/home/teacher")]);
      if (who.kind !== "staff") return out("That isn't a staff account.");
      setMe(who); setHome(all); setFailed(false); got.current = Date.now();
    } catch (e) {
      if (e.status === 401) return out("You've been signed out. Sign in to carry on.");
      if (e.status === 403 && REFUSED[e.reason]) return out(REFUSED[e.reason]); // their account or school was switched off since
      setFailed(true);
    } finally { asking.current = false; setNow(Date.now()); }
  };
  const latest = useRef(); latest.current = load;

  useEffect(() => {
    latest.current();
    const back = () => { if (document.visibilityState === "visible" && Date.now() - got.current > STALE) latest.current(); };
    const moved = () => { setAt(address()); back(); };
    document.addEventListener("visibilitychange", back); window.addEventListener("hashchange", moved);
    return () => { document.removeEventListener("visibilitychange", back); window.removeEventListener("hashchange", moved); };
  }, []);
  // on a new screen: start at the top, and tell screen readers where they are
  useLayoutEffect(() => {
    if (first.current) { first.current = !me; return; }
    window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true });
  }, [at, !!me]);

  if (!me) return failed ? <main class="site-narrow"><div class="ds-card ds-stack"><h1 class="ds-h1">We couldn't load the page</h1><p class="ds-text">Check your internet, then try again.</p><button type="button" class="ds-btn ds-btn--primary" onClick={load}>Try again</button></div></main>
    : <main class="site-narrow"><div class="ds-loading" role="status">Loading</div></main>;
  return (
    <div class="ds-shell ds-shell--page">
      <a class="ds-skip" href="#main" onClick={(e) => { e.preventDefault(); heading.current?.focus(); }}>Skip the menu</a>
      <Menu at={at} me={me} classes={home?.classes} />
      <main id="main">{at === "" ? <Home me={me} home={home} failed={failed} again={load} now={now} heading={heading} /> : <NotBuilt at={at} classes={home?.classes} heading={heading} />}</main>
    </div>
  );
}
