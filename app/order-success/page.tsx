import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export const metadata = { title: "Order confirmed" };

type Props = {
  searchParams?: Promise<{ orderId?: string }>;
};

export default async function OrderSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const orderId = params?.orderId;

  return (
    <section className="checkout-success">
      <div className="success-mark"><Check /></div>
      <p className="kicker">Payment received</p>
      <h1>Your order is<br /><em>confirmed.</em></h1>
      <p>{orderId ? <>Your reference is <strong>{orderId}</strong>. We&apos;ll prepare your candles and contact you with delivery updates.</> : "We&apos;ll prepare your candles and contact you with delivery updates."}</p>
      <Link className="button button--dark" href="/shop">Keep exploring <ArrowRight /></Link>
    </section>
  );
}
