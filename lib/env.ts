import { z } from "zod";
import { logServerError } from "@/lib/runtime";

export type ConfigGroup = "core" | "authentication" | "payment" | "storage" | "email" | "monitoring";

export class ConfigurationError extends Error {
  readonly group: ConfigGroup;
  readonly fields: string[];

  constructor(group: ConfigGroup, fields: string[]) {
    super(`Invalid ${group} configuration: ${fields.join(", ")}`);
    this.name = "ConfigurationError";
    this.group = group;
    this.fields = fields;
  }
}

function read<T extends z.ZodType>(group: ConfigGroup, schema: T, values: unknown): z.infer<T> {
  const parsed = schema.safeParse(values);
  if (parsed.success) return parsed.data;
  const fields = [...new Set(parsed.error.issues.map((issue) => issue.path.join(".") || "configuration"))];
  const error = new ConfigurationError(group, fields);
  logServerError("environment-configuration", error);
  throw error;
}

const required = z.string().trim().min(1);

export function getCoreEnv() {
  return read("core", z.object({ DATABASE_URL: required }), { DATABASE_URL: process.env.DATABASE_URL });
}

export function getAuthEnv() {
  return read("authentication", z.object({ JWT_ACCESS_SECRET: z.string().min(32) }), {
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || process.env.AUTH_SECRET
  });
}

export function getPaymentEnv() {
  return read("payment", z.object({
    RAZORPAY_KEY_ID: required,
    RAZORPAY_KEY_SECRET: required,
    RAZORPAY_WEBHOOK_SECRET: required
  }), {
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET
  });
}

export function getStorageEnv() {
  return read("storage", z.object({
    STORAGE_PROVIDER: required,
    STORAGE_BUCKET: required,
    STORAGE_REGION: required,
    STORAGE_ACCESS_KEY: required,
    STORAGE_SECRET_KEY: required
  }), Object.fromEntries(["STORAGE_PROVIDER", "STORAGE_BUCKET", "STORAGE_REGION", "STORAGE_ACCESS_KEY", "STORAGE_SECRET_KEY"].map((key) => [key, process.env[key]])));
}

export function getEmailEnv() {
  return read("email", z.object({ EMAIL_FROM: z.email(), SMTP_HOST: required, SMTP_PORT: z.coerce.number().int().positive(), SMTP_USER: required, SMTP_PASSWORD: required }), {
    EMAIL_FROM: process.env.EMAIL_FROM, SMTP_HOST: process.env.SMTP_HOST, SMTP_PORT: process.env.SMTP_PORT, SMTP_USER: process.env.SMTP_USER, SMTP_PASSWORD: process.env.SMTP_PASSWORD
  });
}

export function getMonitoringEnv() {
  return read("monitoring", z.object({ SENTRY_DSN: z.url() }), { SENTRY_DSN: process.env.SENTRY_DSN });
}
