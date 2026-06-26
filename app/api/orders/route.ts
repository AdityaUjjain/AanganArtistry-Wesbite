import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { audit } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveLocalOrder } from "@/lib/local-order-store";
import { createRazorpayOrder, RAZORPAY_KEY_ID } from "@/lib/razorpay";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email(),
    phone: z.string().regex(/^[0-9+() -]{8,20}$/),
    address: z.string().trim().min(10).max(240)
  }),
  lines: z.array(z.object({
    product: z.object({
      id: z.string().min(1).max(120),
      name: z.string().min(1).max(120),
      subtitle: z.string().max(200),
      price: z.number().int().min(0).max(10_000_000)
    }),
    quantity: z.number().int().min(1).max(10)
  })).min(1).max(30)
});

export async function POST(request: Request) {
  const input = orderSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Please check the order details." }, { status: 400 });
  try {
    const subtotal = input.data.lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const shipping = subtotal >= 999 ? 0 : 99;
    const total = subtotal + shipping;
    const id = `AA-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
    const razorpayOrder = await createRazorpayOrder({ amount: total * 100, receipt: id });

    try {
      const customer = await db.customer.upsert({
        where: { email: input.data.customer.email.toLowerCase() },
        update: { name: input.data.customer.name, phone: input.data.customer.phone, address: input.data.customer.address },
        create: { ...input.data.customer, email: input.data.customer.email.toLowerCase() }
      });
      const order = await db.order.create({
        data: {
          id,
          customerId: customer.id,
          subtotal,
          shipping,
          total,
          razorpayOrderId: razorpayOrder.id,
          shippingAddress: input.data.customer.address,
          items: {
            create: input.data.lines.map((line) => ({
              productId: line.product.id.startsWith("custom-") ? null : line.product.id,
              productName: line.product.name,
              variant: line.product.subtitle,
              unitPrice: line.product.price,
              quantity: line.quantity
            }))
          }
        }
      });
      await audit("ORDER_CREATED", "Order", order.id, { total: order.total, razorpayOrderId: razorpayOrder.id }).catch((error) => {
        logServerError("order-audit", error);
      });
    } catch (error) {
      logServerError("order-db-fallback", error);
      await saveLocalOrder({
        id,
        customer: { ...input.data.customer, email: input.data.customer.email.toLowerCase() },
        lines: input.data.lines,
        subtotal,
        shipping,
        total,
        status: "PENDING",
        paymentStatus: "PENDING",
        shippingAddress: input.data.customer.address,
        razorpayOrderId: razorpayOrder.id
      });
    }

    return NextResponse.json({
      data: {
        id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: RAZORPAY_KEY_ID,
        razorpayOrderId: razorpayOrder.id
      }
    }, { status: 201 });
  } catch (error) {
    logServerError("order-create", error);
    return serviceUnavailable("Unable to submit the order right now.");
  }
}
