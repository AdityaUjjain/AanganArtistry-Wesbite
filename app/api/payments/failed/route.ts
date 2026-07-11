import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const failedPaymentSchema = z.object({
  orderId: z.string().min(1),
  error: z.string().trim().max(300).optional()
});

export async function POST(request: Request) {
  const input = failedPaymentSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Invalid order details." }, { status: 400 });

  try {
    // A browser-reported failure is informational only. Razorpay webhooks are authoritative.
    await db.auditLog.create({ data: { action: "PAYMENT_FAILURE_REPORTED", entity: "Order", entityId: input.data.orderId, metadata: input.data.error ? JSON.stringify({ message: input.data.error }) : null } });
    return NextResponse.json({ data: { orderId: input.data.orderId } });
  } catch (error) {
    logServerError("payment-failed", error);
    return serviceUnavailable("Unable to update payment status right now.");
  }
}
