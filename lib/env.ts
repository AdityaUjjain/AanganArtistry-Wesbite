import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  RAZORPAY_KEY_ID: z.string().min(1),
  RAZORPAY_KEY_SECRET: z.string().min(1),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.url().optional()
});

const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const isDevelopment = process.env.NODE_ENV !== "production" && !isBuild;
// AUTH_SECRET is the conventional name used by the existing deployment. Keep
// JWT_ACCESS_SECRET as the preferred explicit name, but accept either so auth
// does not work during development and then fail when the production server starts.
const authSecret = process.env.JWT_ACCESS_SECRET || process.env.AUTH_SECRET;
const buildDefaults = (isBuild || isDevelopment) ? {
  DATABASE_URL: "postgresql://build:build@localhost:5432/build",
  JWT_ACCESS_SECRET: authSecret || "local-only-access-secret-please-do-not-use-123456",
  RAZORPAY_KEY_ID: "build-only",
  RAZORPAY_KEY_SECRET: "build-only-secret",
  RAZORPAY_WEBHOOK_SECRET: "build-only-webhook-secret"
} : {};
const parsed = serverEnvSchema.safeParse({ ...buildDefaults, ...process.env, JWT_ACCESS_SECRET: authSecret || buildDefaults.JWT_ACCESS_SECRET });
if (!parsed.success) {
  throw new Error(`Invalid server environment: ${parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")}`);
}
export const env = parsed.data;
