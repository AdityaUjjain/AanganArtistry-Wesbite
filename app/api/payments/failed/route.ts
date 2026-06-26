import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { markLocalOrderFailed } from "@/lib/local-order-store";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const failedPaymentSchema = z.object({
  orderId: z.string().min(1),
  error: z.string().trim().max(300).optional()
});

export async function POST(request: Request) {
  const input = failedPaymentSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Invalid order details." }, { status: 400 });

  try {
    try {
      await db.order.update({
        where: { id: input.data.orderId },
        data: {
          paymentStatus: "FAILED",
          customerNotes: input.data.error ? `Payment failed: ${input.data.error}` : undefined
        }
      });
    } catch (error) {
      logServerError("payment-failed-db-fallback", error);
      await markLocalOrderFailed(input.data.orderId, input.data.error);
    }
    return NextResponse.json({ data: { orderId: input.data.orderId } });
  } catch (error) {
    logServerError("payment-failed", error);
    return serviceUnavailable("Unable to update payment status right now.");
  }
}
