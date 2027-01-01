/** A request or a sign-in that didn't work. status: the server's, or 0 if it was never reached. reason: the server's word for it. */
export class Problem extends Error {
  constructor(status, reason) { super(`${status} ${reason}`); this.status = status; this.reason = reason; }
}
