// Maths on the sites, drawn exactly as the lessons draw it. This is the only place the sites touch the lessons' maths code: the
// build reads it from src/ (vite.config.js), and nothing in src/ is changed. KaTeX's script loads only when a page has maths.
import { useEffect, useState } from "preact/hooks";
import { pieces, toTex } from "virtual:lesson-maths";
import { mathsWith } from "./mathsWith.js";

let katex = null, loading = null;
const load = () => (loading ??= import("#design/katex/katex.min.js").then((m) => { katex = m.default; }));

/** <Maths text="Solve 3x + 4 = 10" /> */
export function Maths({ text }) {
  const [, drawn] = useState(null), parts = pieces(String(text ?? "")), waiting = !!toTex && !katex && parts.some((p) => p.math);
  useEffect(() => { if (waiting) load().then(() => drawn(true), () => {}); }, [waiting]);
  if (!parts.some((p) => p.math)) return text;
  return <span dangerouslySetInnerHTML={{ __html: mathsWith({ pieces, toTex, katex })(text) }} />;
}
