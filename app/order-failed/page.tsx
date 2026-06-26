import Link from "next/link";
import { ArrowLeft, RefreshCw, X } from "lucide-react";

export const metadata = { title: "Payment failed" };

type Props = {
  searchParams?: Promise<{ orderId?: string; reason?: string }>;
};

export default async function OrderFailedPage({ searchParams }: Props) {
  const params = await searchParams;
  const orderId = params?.orderId;
  const reason = params?.reason || "Payment was not completed.";

  return (
    <section className="checkout-success">
      <div className="success-mark failed-mark"><X /></div>
      <p className="kicker">Payment not completed</p>
      <h1>Let&apos;s try<br /><em>that again.</em></h1>
      <p>{reason}{orderId ? <> Your order reference is <strong>{orderId}</strong>.</> : null}</p>
      <div className="result-actions">
        <Link className="button button--dark" href="/checkout">Retry payment <RefreshCw /></Link>
        <Link className="text-link" href="/shop"><ArrowLeft /> Back to shop</Link>
      </div>
    </section>
  );
}
