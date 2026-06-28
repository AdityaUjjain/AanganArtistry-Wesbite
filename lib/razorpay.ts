import { createHmac, timingSafeEqual } from "node:crypto";

export const RAZORPAY_KEY_ID = "rzp_test_T6IpEQ7Ih1AraC";
export const RAZORPAY_SECRET = "MozUFHdF2d877da6wGCZ1KEX";

type RazorpayOrderResponse = {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string | null;
  status: string;
};

export async function createRazorpayOrder(input: { amount: number; currency?: string; receipt: string; notes?: Record<string, string> }) {
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_SECRET}`).toString("base64")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency ?? "INR",
      receipt: input.receipt,
      payment_capture: 1,
      notes: input.notes
    })
  }).catch((error) => {
    throw new Error(`Razorpay could not be reached: ${error instanceof Error ? error.message : "network request failed"}`);
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`Razorpay order creation failed: ${payload?.error?.description ?? response.statusText}`);
  }

  return payload as RazorpayOrderResponse;
}

export function verifyRazorpaySignature(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const expected = createHmac("sha256", RAZORPAY_SECRET)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");

  const received = Buffer.from(input.razorpaySignature, "hex");
  const computed = Buffer.from(expected, "hex");
  return received.length === computed.length && timingSafeEqual(received, computed);
}
