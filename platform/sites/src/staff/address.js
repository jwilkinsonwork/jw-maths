import { PLANNED } from "./planned.js";

/** Which screen an address is for, and which class: "class/<id>/analysis" -> { screen: "class/analysis", id } */
export function screenAt(at) {
  const [kind, id, part] = at.split("/"), screen = ["class", "student", "lesson"].includes(kind) ? (id ? [kind, part].filter(Boolean).join("/") : null) : at;
  return { screen: screen && Object.hasOwn(PLANNED, screen) ? screen : null, id };
}
