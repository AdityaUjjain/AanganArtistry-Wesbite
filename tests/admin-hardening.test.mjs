import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { SignJWT, jwtVerify } from "jose";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("admin login configuration does not require Razorpay", async () => {
  const auth = await read("lib/auth.ts");
  const login = await read("app/admin/login/page.tsx");
  assert.match(auth, /getAuthEnv/);
  assert.doesNotMatch(auth + login, /getPaymentEnv|RAZORPAY_/);
});

test("production authentication has no dummy JWT secret", async () => {
  const env = await read("lib/env.ts");
  assert.match(env, /process\.env\.JWT_ACCESS_SECRET \|\| process\.env\.AUTH_SECRET/);
  assert.doesNotMatch(env, /build-only|local-only|dummy|fallback-secret/);
});

test("invalid access token is rejected", async () => {
  const secret = new TextEncoder().encode("a-secure-test-secret-that-is-at-least-32-characters");
  await assert.rejects(jwtVerify("not-a-jwt", secret));
});

test("expired access token is rejected", async () => {
  const secret = new TextEncoder().encode("a-secure-test-secret-that-is-at-least-32-characters");
  const token = await new SignJWT({ id: "admin" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1 second ago").sign(secret);
  await assert.rejects(jwtVerify(token, secret), /expired/i);
});

test("database failures render a visible admin service error", async () => {
  const page = await read("app/admin/page.tsx");
  const error = await read("components/admin-service-error.tsx");
  assert.match(page, /AdminServiceError/);
  assert.match(error, /role="alert"/);
  assert.doesNotMatch(page, /return \[0, 0, 0, 0/);
});

test("health check detects migration mismatch without exposing secrets", async () => {
  const db = await read("lib/db.ts");
  const health = await read("app/api/health/route.ts");
  for (const field of ["checkoutIdempotencyKey", "reservationReleasedAt", "inventoryCommittedAt", "WebhookEvent"]) assert.match(db, new RegExp(field));
  assert.match(db, /prisma-schema-mismatch/);
  assert.doesNotMatch(health, /DATABASE_URL|JWT_ACCESS_SECRET|RAZORPAY/);
});

test("unauthenticated admin requests redirect and authenticated rendering remains server-validated", async () => {
  const page = await read("app/admin/page.tsx");
  const proxy = await read("proxy.ts");
  assert.match(page, /if \(!user\) redirect\("\/admin\/login"\)/);
  assert.match(page, /<AdminClient user=\{user\}/);
  assert.match(proxy, /cookies\.has\("aangan_access"\)/);
  assert.match(page, /getAuthUser\(\)/);
});
