import { Icon } from "./Icon.jsx";

/** Something is still loading (J, 30 Dec 2026): a small circle that turns, with "Loading" for screen readers. It keeps still for anyone who has asked their device for less movement. */
export const Loading = () => <div class="ds-loading" role="status"><Icon name="loaderCircle" /><span class="ds-sr">Loading</span></div>;
