import { NextResponse } from "next/server";
import { z } from "zod";
import { audit } from "@/lib/auth";
import { db } from "@/lib/db";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const paymentSchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1)
});

export async function POST(request: Request) {
  const input = paymentSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });

  try {
    const verified = verifyRazorpaySignature({
      razorpayOrderId: input.data.razorpay_order_id,
      razorpayPaymentId: input.data.razorpay_payment_id,
      razorpaySignature: input.data.razorpay_signature
    });

    const order = await db.order.findUnique({ where: { id: input.data.orderId }, include: { items: true } });
    if (!order || order.razorpayOrderId !== input.data.razorpay_order_id) {
      return NextResponse.json({ error: "Payment does not match this order." }, { status: 400 });
    }
    const orderId = order.id;
    if (!verified) return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });

    await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
      if (!current || current.paymentStatus === "PAID" || current.inventoryCommittedAt) return;
      for (const item of current.items) if (item.productId) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, reservedQuantity: { gte: item.quantity }, stockQuantity: { gte: item.quantity } },
          data: { stockQuantity: { decrement: item.quantity }, reservedQuantity: { decrement: item.quantity } }
        });
        if (updated.count !== 1) throw new Error("INVENTORY_COMMIT_FAILED");
        await tx.inventoryLog.create({ data: { productId: item.productId, change: -item.quantity, reason: "SALE_COMMITTED", note: current.id } });
      }
      await tx.order.update({ where: { id: current.id }, data: { status: "CONFIRMED", paymentStatus: "PAID", inventoryCommittedAt: new Date(), razorpayPaymentId: input.data.razorpay_payment_id, razorpaySignature: input.data.razorpay_signature } });
    });
        await audit("PAYMENT_VERIFIED", "Order", orderId, {
          razorpayOrderId: input.data.razorpay_order_id,
          razorpayPaymentId: input.data.razorpay_payment_id
        }).catch((error) => {
          logServerError("payment-audit", error);
        });

    return NextResponse.json({ data: { orderId } });
  } catch (error) {
    logServerError("payment-verify", error);
    return serviceUnavailable("Unable to verify the payment right now.");
  }
}
