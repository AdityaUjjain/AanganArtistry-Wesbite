"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from "lucide-react";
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

export function CheckoutClient() {
  const lines = useStore((state) => state.lines);
  const clear = useStore((state) => state.clear);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = checkoutSchema.safeParse(data);
    if (!result.success) {
      setError("Please check your contact and delivery details.");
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
      return;
    }
    clear();
    setOrderId(payload.data.id);
  }

  if (orderId) return <section className="checkout-success"><div className="success-mark"><Check /></div><p className="kicker">Request received</p><h1>Your candles are<br /><em>one step closer.</em></h1><p>We&apos;ll contact you to confirm availability and payment. Your reference is <strong>{orderId}</strong>.</p><Link className="button button--dark" href="/shop">Keep exploring <ArrowRight /></Link></section>;

  if (!lines.length) return <section className="checkout-empty"><p className="kicker">Your bag</p><h1>Nothing here<br /><em>just yet.</em></h1><p>Let&apos;s find a candle that feels like you.</p><Link className="button button--dark" href="/shop">Explore candles <ArrowRight /></Link></section>;

  return (
    <section className="checkout-page section-shell">
      <Link className="text-link" href="/shop"><ArrowLeft /> Continue shopping</Link>
      <div className="checkout-layout">
        <div><p className="kicker"><span /> Order request</p><h1>Where should we<br /><em>send the warmth?</em></h1>
          <form className="modern-form" onSubmit={submit}>
            <div className="form-section"><span>01</span><div><h2>Your details</h2><p>We&apos;ll use these only to confirm your order.</p></div></div>
            <div className="form-grid"><label>Full name<input name="name" autoComplete="name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label><label className="full">Delivery address<textarea name="address" autoComplete="street-address" rows={4} required /></label></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark button--full" type="submit">Send order request <ArrowRight /></button><small className="secure-note"><LockKeyhole /> No payment is collected online. We confirm every handmade order personally.</small>
          </form>
        </div>
        <aside className="checkout-summary"><p className="kicker">Your selection</p>{lines.map(({ product, quantity }) => <article key={product.id}><div className="summary-swatch" style={{ background: product.tone }} /><div><h3>{product.name}</h3><p>{product.subtitle} · Qty {quantity}</p></div><strong>{formatCurrency(product.price * quantity)}</strong></article>)}<dl><div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div><div><dt>Delivery</dt><dd>{shipping ? formatCurrency(shipping) : "Complimentary"}</dd></div><div className="summary-total"><dt>Estimated total</dt><dd>{formatCurrency(subtotal + shipping)}</dd></div></dl></aside>
      </div>
    </section>
  );
}
