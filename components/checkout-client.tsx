"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Globe2, LockKeyhole, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { z } from "zod";
import { formatCurrency } from "@/lib/data";
import { useStore } from "@/lib/store";

const countryStateOptions: Record<string, string[]> = {
  India: [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ],
  "United States": [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
    "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
    "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
    "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
    "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
    "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
  ],
  Canada: ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan"],
  Pakistan: ["Azad Jammu and Kashmir", "Balochistan", "Gilgit-Baltistan", "Islamabad Capital Territory", "Khyber Pakhtunkhwa", "Punjab", "Sindh"],
  "United Kingdom": ["England", "Northern Ireland", "Scotland", "Wales"],
  Australia: ["Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland", "South Australia", "Tasmania", "Victoria", "Western Australia"],
  "United Arab Emirates": ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain"],
  Nepal: ["Bagmati", "Gandaki", "Karnali", "Koshi", "Lumbini", "Madhesh", "Sudurpashchim"],
  Singapore: ["Central", "East", "North", "North-East", "West"]
};

const countries = Object.keys(countryStateOptions);

const phonePrefixes = [
  { code: "+91", label: "India" },
  { code: "+92", label: "Pakistan" },
  { code: "+1", label: "US/Canada" },
  { code: "+44", label: "UK" },
  { code: "+61", label: "Australia" },
  { code: "+971", label: "UAE" },
  { code: "+977", label: "Nepal" },
  { code: "+65", label: "Singapore" }
];

const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  deliveryScope: z.enum(["National", "International"]),
  country: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  address: z.string().trim().min(10).max(240),
  postalCode: z.string().trim().min(3).max(12).regex(/^[A-Za-z0-9 -]+$/),
  phonePrefix: z.string().trim().regex(/^\+[0-9]{1,4}$/),
  phoneNumber: z.string().trim().regex(/^[0-9 ()-]{6,16}$/)
}).transform((data) => ({
  ...data,
  phone: `${data.phonePrefix}${data.phoneNumber.replace(/[^\d]/g, "")}`
}));

type CheckoutCustomer = z.infer<typeof checkoutSchema>;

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
  notes: Record<string, string>;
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

function getRazorpayNotes(orderId: string, customer: CheckoutCustomer) {
  return {
    order_id: orderId,
    name: customer.name,
    phone: customer.phone,
    delivery: customer.deliveryScope,
    country: customer.country,
    state: customer.state,
    postal_code: customer.postalCode,
    address: customer.address.slice(0, 240)
  };
}

export function CheckoutClient() {
  const lines = useStore((state) => state.lines);
  const clear = useStore((state) => state.clear);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [deliveryScope, setDeliveryScope] = useState<"National" | "International">("National");
  const [country, setCountry] = useState("India");
  const states = useMemo(() => countryStateOptions[country] ?? [], [country]);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;

  function updateDeliveryScope(value: "National" | "International") {
    setDeliveryScope(value);
    setCountry(value === "National" ? "India" : "United States");
  }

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
      body: JSON.stringify({
        shippingAddress: result.data,
        items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
        checkoutIdempotencyKey: idempotencyKey
      })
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
      notes: getRazorpayNotes(order.id, result.data),
      theme: {
        color: "#B95332"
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
      <div className="checkout-layout checkout-layout--polished">
        <div className="checkout-main">
          <p className="kicker"><span /> Secure checkout</p>
          <h1>Where should we<br /><em>send the warmth?</em></h1>
          <form className="modern-form checkout-form" onSubmit={submit}>
            <div className="form-section"><span>01</span><div><h2>Contact details</h2><p>Used for Razorpay confirmation and delivery updates.</p></div></div>
            <div className="form-grid checkout-form-grid">
              <label><span><UserRound /> Name</span><input name="name" autoComplete="name" required /></label>
              <label><span><Mail /> Email address</span><input name="email" type="email" autoComplete="email" required /></label>
              <label className="phone-field"><span><Phone /> Phone number</span><div><select name="phonePrefix" defaultValue="+91" aria-label="Phone country code">{phonePrefixes.map((prefix) => <option key={prefix.code} value={prefix.code}>{prefix.code} {prefix.label}</option>)}</select><input name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel-national" required /></div></label>
            </div>

            <div className="form-section"><span>02</span><div><h2>Delivery address</h2><p>Choose national for India, or international for other destinations.</p></div></div>
            <div className="scope-toggle" role="radiogroup" aria-label="Delivery scope">
              {(["National", "International"] as const).map((scope) => (
                <label key={scope} className={deliveryScope === scope ? "active" : ""}>
                  <input type="radio" name="deliveryScope" value={scope} checked={deliveryScope === scope} onChange={() => updateDeliveryScope(scope)} />
                  <Globe2 /> {scope}
                </label>
              ))}
            </div>
            <input type="hidden" name="country" value={deliveryScope === "National" ? "India" : country} />
            <div className="form-grid checkout-form-grid">
              {deliveryScope === "International" && (
                <label><span><Globe2 /> Country</span><select value={country} onChange={(event) => setCountry(event.target.value)}>{countries.filter((item) => item !== "India").map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              )}
              <label><span><MapPin /> State</span><select name="state" required>{states.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label><span>Pin-code / Zip</span><input name="postalCode" autoComplete="postal-code" required /></label>
              <label className="full"><span>Address</span><textarea name="address" autoComplete="street-address" rows={4} required /></label>
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark button--full" type="submit" disabled={submitting}>{submitting ? "Opening secure payment..." : "Pay securely"} <ArrowRight /></button>
            <small className="secure-note"><LockKeyhole /> Secure payment powered by Razorpay. Your order is confirmed only after signature verification.</small>
          </form>
        </div>
        <aside className="checkout-summary checkout-summary--polished">
          <p className="kicker">Your selection</p>
          {lines.map(({ product, quantity }) => <article key={product.id}><div className="summary-swatch" style={{ background: product.tone }} /><div><h3>{product.name}</h3><p>{product.subtitle} - Qty {quantity}</p></div><strong>{formatCurrency(product.price * quantity)}</strong></article>)}
          <dl><div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div><div><dt>Delivery</dt><dd>{shipping ? formatCurrency(shipping) : "Complimentary"}</dd></div><div className="summary-total"><dt>Total</dt><dd>{formatCurrency(subtotal + shipping)}</dd></div></dl>
        </aside>
      </div>
    </section>
  );
}
