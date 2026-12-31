// The Lucide icons, from the design system. Only the ones named here go into a site.
import arrowRight from "#design/icons/arrow-right.svg?raw";
import chartColumn from "#design/icons/chart-column.svg?raw";
import check from "#design/icons/check.svg?raw";
import chevronDown from "#design/icons/chevron-down.svg?raw";
import circleQuestionMark from "#design/icons/circle-question-mark.svg?raw";
import clock from "#design/icons/clock.svg?raw";
import eye from "#design/icons/eye.svg?raw";
import hand from "#design/icons/hand.svg?raw";
import house from "#design/icons/house.svg?raw";
import info from "#design/icons/info.svg?raw";
import loaderCircle from "#design/icons/loader-circle.svg?raw";
import logOut from "#design/icons/log-out.svg?raw";
import menu from "#design/icons/menu.svg?raw";
import messageSquare from "#design/icons/message-square.svg?raw";
import pencil from "#design/icons/pencil.svg?raw";
import presentation from "#design/icons/presentation.svg?raw";
import rotateCcw from "#design/icons/rotate-ccw.svg?raw";
import search from "#design/icons/search.svg?raw";
import settings from "#design/icons/settings.svg?raw";
import ticket from "#design/icons/ticket.svg?raw";
import triangleAlert from "#design/icons/triangle-alert.svg?raw";
import users from "#design/icons/users.svg?raw";

const ICONS = { arrowRight, chartColumn, check, chevronDown, circleQuestionMark, clock, eye, hand, house, info, loaderCircle, logOut, menu, messageSquare, pencil, presentation, rotateCcw, search, settings, ticket, triangleAlert, users };
// what's inside the <svg>, without Lucide's own size and colour: design.css sets those
const inside = Object.fromEntries(Object.entries(ICONS).map(([name, svg]) => [name, svg.replace(/<!--[\s\S]*?-->/, "").replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, "").trim()]));

/** The words beside it say what it means, so screen readers skip it. On its own in a button, the button needs a label. */
export const Icon = ({ name, small }) => <svg class={`ds-icon${small ? " ds-icon--small" : ""}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: inside[name] }} />;
