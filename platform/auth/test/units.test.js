// Small parts on their own: reading the network address, device ids, and the facts a staff sign-in check reads
// from Google's and Microsoft's own sign-in tokens.
import { test } from "node:test";
import assert from "node:assert/strict";
import { clientNetwork, networkOf, newDevice, validDevice } from "../src/network.js";
import { signInFacts, tokenClaims } from "../src/staffCheck.js";
import { configFromEnv } from "../src/app.js";
import { fakeProviderToken, googleClaims, microsoftClaims, TENANT_A, PERSONAL_MS } from "./harness.js";

const req = (xff, socket = "10.0.0.9") => ({ headers: xff === undefined ? {} : { "x-forwarded-for": xff }, socket: { remoteAddress: socket } });

test("the network is the address the trusted front end appended, never one the client wrote", () => {
  assert.equal(clientNetwork(req("203.0.113.7")), "203.0.113.7");
  assert.equal(clientNetwork(req("198.51.100.1, 198.51.100.2, 203.0.113.7")), "203.0.113.7", "client-written entries ignored");
  assert.equal(clientNetwork(req("198.51.100.1, 203.0.113.7, 10.1.1.1"), 2), "203.0.113.7", "two trusted hops");
  assert.equal(clientNetwork(req(undefined)), "10.0.0.9", "no header: the connection's own address");
  assert.equal(clientNetwork(req("203.0.113.7"), 3), "10.0.0.9", "fewer entries than hops: the connection's own address");
});

test("network addresses: IPv4 whole, IPv6 by /64, anything else 'unknown'", () => {
  assert.equal(networkOf("203.0.113.7"), "203.0.113.7");
  assert.equal(networkOf("::ffff:203.0.113.7"), "203.0.113.7");
  assert.equal(networkOf("2001:db8:aa:bb:1:2:3:4"), "2001:db8:aa:bb::/64");
  assert.equal(networkOf("2001:db8:aa:bb:ffff::1"), "2001:db8:aa:bb::/64", "same /64, same network");
  assert.equal(networkOf("2001:0db8::1"), "2001:db8:0:0::/64");
  assert.equal(networkOf("[2001:db8::1]"), "2001:db8:0:0::/64");
  for (const bad of ["", null, "not an address", "999.1.1.1", "203.0.113.7, 10.0.0.1"]) assert.equal(networkOf(bad), "unknown");
});

test("device ids: random, URL-safe, and only our own shape is accepted", () => {
  const a = newDevice();
  const b = newDevice();
  assert.notEqual(a, b);
  assert.ok(validDevice(a) && validDevice(b));
  for (const bad of ["short", "x".repeat(65), "has space in it xx", "semi;colon;in;it;x", 12345, null, {}]) assert.equal(validDevice(bad), false);
});

const event = (provider, claims, user = {}) => ({
  data: { uid: "uid-1", email: claims.email, emailVerified: false, ...user },
  credential: { signInMethod: provider, idToken: fakeProviderToken(claims) },
  additionalUserInfo: { providerId: provider, profile: {} },
  ipAddress: "203.0.113.7",
  userAgent: "TestBrowser/1.0",
});

test("google: the Workspace domain (hd), the verified email and the account's own id come from Google's token", () => {
  const f = signInFacts(event("google.com", googleClaims("g-sub-1", "t@testa.example.invalid", "testa.example.invalid")));
  assert.deepEqual([f.provider, f.org, f.email, f.emailVerified, f.accountId], ["google", "testa.example.invalid", "t@testa.example.invalid", true, "g-sub-1"]);
  const personal = signInFacts(event("google.com", googleClaims("g-sub-2", "t@testa.example.invalid", undefined)));
  assert.equal(personal.org, null, "a personal account has no Workspace domain");
  const unverified = signInFacts(event("google.com", googleClaims("g-sub-3", "t@testa.example.invalid", "testa.example.invalid", false)));
  assert.equal(unverified.emailVerified, false);
});

test("microsoft: the tenant (tid) and the person's id in it (oid) come from Microsoft's token", () => {
  const f = signInFacts(event("microsoft.com", microsoftClaims("m-oid-1", "t@testa.example.invalid", TENANT_A)));
  assert.deepEqual([f.provider, f.org, f.email, f.accountId], ["microsoft", TENANT_A, "t@testa.example.invalid", "m-oid-1"]);
  assert.equal(signInFacts(event("microsoft.com", microsoftClaims("m-oid-2", "t@x.invalid", PERSONAL_MS))).org, PERSONAL_MS);
  // no email on the account: the token's preferred_username
  const noEmail = signInFacts(event("microsoft.com", { oid: "m-oid-3", tid: TENANT_A, preferred_username: "p@testa.example.invalid" }, { email: undefined }));
  assert.equal(noEmail.email, "p@testa.example.invalid");
});

test("other sign-in methods have no provider, and broken tokens give no claims", () => {
  assert.equal(signInFacts(event("password", { email: "x@example.invalid" })).provider, null);
  assert.equal(signInFacts({ data: { uid: "u" } }).provider, null);
  for (const bad of [undefined, null, "", "abc", "a.b.c", "a.!!!.c"]) assert.deepEqual(tokenClaims(bad), {});
});

test("settings: one trusted hop and authenticator apps only, unless set otherwise", () => {
  assert.deepEqual(configFromEnv({}), { trustedProxyHops: 1, consoleSecondFactors: ["totp"] });
  assert.deepEqual(configFromEnv({ TRUSTED_PROXY_HOPS: "2", CONSOLE_SECOND_FACTORS: "totp, phone" }), { trustedProxyHops: 2, consoleSecondFactors: ["totp", "phone"] });
});
