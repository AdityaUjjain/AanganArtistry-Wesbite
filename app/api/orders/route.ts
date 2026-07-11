import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { getPaymentEnv } from "@/lib/env";
import { createRazorpayOrder } from "@/lib/razorpay";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const addressSchema = z.object({
  name: z.string().trim().min(2).max(80), email: z.email(), deliveryScope: z.enum(["National", "International"]),
  country: z.string().trim().min(2).max(80), state: z.string().trim().min(2).max(80),
  address: z.string().trim().min(10).max(240), postalCode: z.string().trim().min(3).max(12),
  phonePrefix: z.string(), phoneNumber: z.string(), phone: z.string().regex(/^\+[0-9]{7,18}$/)
});
const checkoutSchema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(10) })).min(1).max(30),
  shippingAddress: addressSchema,
  checkoutIdempotencyKey: z.uuid()
});

async function releaseReservation(orderId: string) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order || order.reservationReleasedAt || order.inventoryCommittedAt) return;
    for (const item of order.items) if (item.productId) {
      await tx.product.update({ where: { id: item.productId }, data: { reservedQuantity: { decrement: item.quantity } } });
      await tx.inventoryLog.create({ data: { productId: item.productId, change: 0, reason: "RESERVATION_RELEASED", note: order.id } });
    }
    await tx.order.update({ where: { id: order.id }, data: { reservationReleasedAt: new Date(), status: "PAYMENT_FAILED" } });
  });
}

export async function POST(request: Request) {
  const input = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Please check the checkout details." }, { status: 400 });
  let paymentEnv;
  try {
    paymentEnv = getPaymentEnv();
  } catch (error) {
    logServerError("payment-configuration", error);
    return serviceUnavailable("Checkout is temporarily unavailable.");
  }
  const existing = await db.order.findUnique({ where: { checkoutIdempotencyKey: input.data.checkoutIdempotencyKey } }).catch(() => null);
  if (existing?.razorpayOrderId) return NextResponse.json({ data: { id: existing.id, amount: existing.total, currency: "INR", keyId: paymentEnv.RAZORPAY_KEY_ID, razorpayOrderId: existing.razorpayOrderId } });

  const id = `AA-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
  try {
    const order = await db.$transaction(async (tx) => {
      const ids = [...new Set(input.data.items.map((item) => item.productId))];
      const products = await tx.product.findMany({ where: { id: { in: ids }, status: "ACTIVE", deletedAt: null } });
      if (products.length !== ids.length) throw new Error("PRODUCT_UNAVAILABLE");
      const byId = new Map(products.map((product) => [product.id, product]));
      let subtotal = 0;
      for (const item of input.data.items) {
        const product = byId.get(item.productId)!;
        const reserved = await tx.product.updateMany({
          where: { id: product.id, stockQuantity: { gte: product.reservedQuantity + item.quantity }, reservedQuantity: product.reservedQuantity },
          data: { reservedQuantity: { increment: item.quantity } }
        });
        if (reserved.count !== 1) throw new Error("OUT_OF_STOCK");
        subtotal += (product.discountPrice ?? product.price) * item.quantity;
      }
      const shipping = subtotal >= 999 ? 0 : 99;
      const address = input.data.shippingAddress;
      const customer = await tx.customer.upsert({ where: { email: address.email.toLowerCase() }, update: { name: address.name, phone: address.phone }, create: { email: address.email.toLowerCase(), name: address.name, phone: address.phone } });
      return tx.order.create({ data: {
        id, customerId: customer.id, status: "INVENTORY_RESERVED", subtotal, shipping, total: subtotal + shipping,
        checkoutIdempotencyKey: input.data.checkoutIdempotencyKey,
        shippingAddress: `${address.address}\n${address.state}, ${address.country} ${address.postalCode}\nPhone: ${address.phone}`,
        items: { create: input.data.items.map((item) => { const product = byId.get(item.productId)!; return { productId: product.id, productName: product.name, unitPrice: product.discountPrice ?? product.price, quantity: item.quantity }; }) }
      }});
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    try {
      const razorpay = await createRazorpayOrder({ amount: order.total, receipt: order.id, notes: { order_id: order.id } });
      await db.order.update({ where: { id: order.id }, data: { razorpayOrderId: razorpay.id, paymentStatus: "PENDING" } });
      return NextResponse.json({ data: { id: order.id, amount: razorpay.amount, currency: razorpay.currency, keyId: paymentEnv.RAZORPAY_KEY_ID, razorpayOrderId: razorpay.id } }, { status: 201 });
    } catch (error) {
      await releaseReservation(order.id);
      throw error;
    }
  } catch (error) {
    logServerError("checkout-create", error);
    if (error instanceof Error && ["OUT_OF_STOCK", "PRODUCT_UNAVAILABLE"].includes(error.message)) return NextResponse.json({ error: "An item is unavailable or out of stock. Please review your bag." }, { status: 409 });
    return serviceUnavailable("Checkout is temporarily unavailable. No payment was created; please retry.");
  }
}
