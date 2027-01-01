import { useLayoutEffect } from "preact/hooks";
import { NAME } from "./name.js";

/** The words on the browser's tab. */
export const useTitle = (title) => useLayoutEffect(() => { document.title = `${title} | ${NAME}`; }, [title]);
