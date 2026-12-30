/** The product's name: a placeholder until the trademark check (platform/DECISIONS.md, "Design direction"). Change it here only. */
export const NAME = "[Name]";
/** "Quillby, Ada" -> "Ada Quillby", as today */
export const firstLast = (name) => { const [last, first] = String(name).split(","); return first ? `${first.trim()} ${last.trim()}` : String(name); };
