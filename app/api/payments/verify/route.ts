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
    const order = await db.order.findUnique({ where: { id: input.data.orderId } });
    if (!order || order.razorpayOrderId !== input.data.razorpay_order_id) {
      return NextResponse.json({ error: "Payment does not match this order." }, { status: 400 });
    }

    const verified = verifyRazorpaySignature({
      razorpayOrderId: input.data.razorpay_order_id,
      razorpayPaymentId: input.data.razorpay_payment_id,
      razorpaySignature: input.data.razorpay_signature
    });

    if (!verified) {
      await db.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }

    await db.order.update({
      where: { id: order.id },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        razorpayPaymentId: input.data.razorpay_payment_id,
        razorpaySignature: input.data.razorpay_signature
      }
    });
    await audit("PAYMENT_VERIFIED", "Order", order.id, {
      razorpayOrderId: input.data.razorpay_order_id,
      razorpayPaymentId: input.data.razorpay_payment_id
    });

    return NextResponse.json({ data: { orderId: order.id } });
  } catch (error) {
    logServerError("payment-verify", error);
    return serviceUnavailable("Unable to verify the payment right now.");
  }
}
