import { PrismaClient } from "@prisma/client";
import { getCoreEnv } from "@/lib/env";
import { logServerError } from "@/lib/runtime";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export async function checkDatabaseReadiness() {
  try {
    getCoreEnv();
    await db.$queryRaw`SELECT 1`;
    const rows = await db.$queryRaw<Array<{ checkoutIdempotencyKey: string | null; reservationReleasedAt: string | null; inventoryCommittedAt: string | null; WebhookEvent: string | null }>>`
      SELECT
        to_regclass('public."WebhookEvent"')::text AS "WebhookEvent",
        (SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'Order' AND column_name = 'checkoutIdempotencyKey') AS "checkoutIdempotencyKey",
        (SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'Order' AND column_name = 'reservationReleasedAt') AS "reservationReleasedAt",
        (SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'Order' AND column_name = 'inventoryCommittedAt') AS "inventoryCommittedAt"
    `;
    const schema = rows[0];
    const enumRows = await db.$queryRaw<Array<{ enumlabel: string }>>`
      SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid WHERE t.typname = 'OrderStatus'
    `;
    const requiredStatuses = ["PENDING", "INVENTORY_RESERVED", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED", "PAYMENT_FAILED", "EXPIRED"];
    const statuses = new Set(enumRows.map((row) => row.enumlabel));
    const ready = Boolean(schema?.WebhookEvent && schema.checkoutIdempotencyKey && schema.reservationReleasedAt && schema.inventoryCommittedAt && requiredStatuses.every((status) => statuses.has(status)));
    if (!ready) logServerError("prisma-schema-mismatch", new Error("Required database objects are missing; run prisma migrate deploy"));
    return { connected: true, schemaReady: ready };
  } catch (error) {
    logServerError("database-connection", error);
    return { connected: false, schemaReady: false };
  }
}
