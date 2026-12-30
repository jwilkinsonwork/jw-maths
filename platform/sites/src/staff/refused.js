// Why someone was turned away, for each of the server's reasons.
// The words aren't agreed yet: "Step 6b" in platform/DECISIONS.md, Open
export const REFUSED = {
  "not-school-account": "That isn't a school account. Use the Google or Microsoft account your school gave you.",
  "not-staff": "That account isn't on your school's staff list. Ask your school admin to add you.",
  "no-email": "That account has no email address, so we can't match it to your school.",
  "email-not-verified": "That account's email address hasn't been checked by Google or Microsoft yet.",
  "bound-to-other-account": "Someone has already signed in as you with a different account. Ask your school admin.",
  "staff-inactive": "Your account is switched off. Ask your school admin.",
  "school-off": "Your school's account is switched off. Ask your school admin.",
  "popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.",
  offline: "We couldn't connect. Check your internet, then try again.",
  closed: "The sign-in window was closed. Try again when you're ready.",
};
