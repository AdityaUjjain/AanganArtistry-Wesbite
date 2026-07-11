import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyRazorpayWebhook } from "@/lib/razorpay";
import { logServerError } from "@/lib/runtime";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  try {
    if (!signature || !verifyRazorpayWebhook(rawBody, signature)) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    const payload = JSON.parse(rawBody) as { id?: string; event?: string; payload?: { payment?: { entity?: { order_id?: string; id?: string } } } };
    const eventId = payload.id ?? createHash("sha256").update(rawBody).digest("hex");
    const existing = await db.webhookEvent.findUnique({ where: { id: eventId } });
    if (existing?.status === "PROCESSED") return NextResponse.json({ ok: true });
    if (!existing) await db.webhookEvent.create({ data: { id: eventId, eventType: payload.event ?? "unknown", payloadHash: createHash("sha256").update(rawBody).digest("hex") } });
    const payment = payload.payload?.payment?.entity;
    if (payment?.order_id && ["payment.captured", "order.paid"].includes(payload.event ?? "")) {
      await db.order.updateMany({ where: { razorpayOrderId: payment.order_id, paymentStatus: { not: "PAID" } }, data: { paymentStatus: "PAID", razorpayPaymentId: payment.id } });
    }
    await db.webhookEvent.update({ where: { id: eventId }, data: { status: "PROCESSED", processedAt: new Date() } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logServerError("razorpay-webhook", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
