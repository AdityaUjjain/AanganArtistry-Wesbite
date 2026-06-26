"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { formatCurrency } from "@/lib/data";
import { useStore } from "@/lib/store";

const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  phone: z.string().regex(/^[0-9+() -]{8,20}$/),
  address: z.string().trim().min(10).max(240)
});

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes: {
    order_id: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
};

type RazorpayCheckout = {
  open: () => void;
  on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

function loadRazorpayCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient() {
  const lines = useStore((state) => state.lines);
  const clear = useStore((state) => state.clear);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;

  async function markPaymentFailed(orderId: string, message: string) {
    await fetch("/api/payments/failed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, error: message })
    }).catch(() => undefined);
  }

  function redirectFailed(orderId: string, message: string) {
    window.location.href = `/order-failed?orderId=${encodeURIComponent(orderId)}&reason=${encodeURIComponent(message)}`;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = checkoutSchema.safeParse(data);
    if (!result.success) {
      setError("Please check your contact and delivery details.");
      setSubmitting(false);
      return;
    }

    const ready = await loadRazorpayCheckout();
    if (!ready || !window.Razorpay) {
      setError("Unable to load Razorpay Checkout. Please check your connection and try again.");
      setSubmitting(false);
      return;
    }

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer: result.data, lines })
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || "Unable to submit the order right now.");
      setSubmitting(false);
      return;
    }

    const order = payload.data;
    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Aangan Artistry",
      description: `Order ${order.id}`,
      order_id: order.razorpayOrderId,
      prefill: {
        name: result.data.name,
        email: result.data.email,
        contact: result.data.phone
      },
      notes: {
        order_id: order.id
      },
      theme: {
        color: "#D96B2B"
      },
      handler: async (payment) => {
        const verifyResponse = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id, ...payment })
        });
        const verifyPayload = await verifyResponse.json();

        if (!verifyResponse.ok) {
          redirectFailed(order.id, verifyPayload.error || "Payment verification failed.");
          return;
        }

        clear();
        window.location.href = `/order-success?orderId=${encodeURIComponent(order.id)}`;
      },
      modal: {
        ondismiss: async () => {
          await markPaymentFailed(order.id, "Payment was cancelled before completion.");
          redirectFailed(order.id, "Payment was cancelled before completion.");
        }
      }
    });

    checkout.on("payment.failed", async (failure) => {
      const message = failure.error?.description || failure.error?.reason || "Payment failed. Please try again.";
      await markPaymentFailed(order.id, message);
      redirectFailed(order.id, message);
    });

    checkout.open();
    setSubmitting(false);
  }

  if (!lines.length) {
    return <section className="checkout-empty"><p className="kicker">Your bag</p><h1>Nothing here<br /><em>just yet.</em></h1><p>Let&apos;s find a candle that feels like you.</p><Link className="button button--dark" href="/shop">Explore candles <ArrowRight /></Link></section>;
  }

  return (
    <section className="checkout-page section-shell">
      <Link className="text-link" href="/shop"><ArrowLeft /> Continue shopping</Link>
      <div className="checkout-layout">
        <div><p className="kicker"><span /> Secure checkout</p><h1>Where should we<br /><em>send the warmth?</em></h1>
          <form className="modern-form" onSubmit={submit}>
            <div className="form-section"><span>01</span><div><h2>Your details</h2><p>We&apos;ll use these for delivery and payment confirmation.</p></div></div>
            <div className="form-grid"><label>Full name<input name="name" autoComplete="name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label><label className="full">Delivery address<textarea name="address" autoComplete="street-address" rows={4} required /></label></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark button--full" type="submit" disabled={submitting}>{submitting ? "Opening secure payment..." : "Pay securely"} <ArrowRight /></button><small className="secure-note"><LockKeyhole /> Secure test payment powered by Razorpay. Your order is confirmed only after signature verification.</small>
          </form>
        </div>
        <aside className="checkout-summary"><p className="kicker">Your selection</p>{lines.map(({ product, quantity }) => <article key={product.id}><div className="summary-swatch" style={{ background: product.tone }} /><div><h3>{product.name}</h3><p>{product.subtitle} - Qty {quantity}</p></div><strong>{formatCurrency(product.price * quantity)}</strong></article>)}<dl><div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div><div><dt>Delivery</dt><dd>{shipping ? formatCurrency(shipping) : "Complimentary"}</dd></div><div className="summary-total"><dt>Total</dt><dd>{formatCurrency(subtotal + shipping)}</dd></div></dl></aside>
      </div>
    </section>
  );
}
