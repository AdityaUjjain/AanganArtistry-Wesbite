"use client";

import { Activity, Box, CircleDollarSign, Clock3, PackageCheck, Search, ShoppingBag, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/data";
import type { AuthUser } from "@/lib/auth";

type Props = {
  user: AuthUser;
  metrics: { productCount: number; lowStock: number; orderCount: number; customerCount: number; revenue: number };
  orders: { id: string; customer: string; email: string; status: string; total: number }[];
};

export function AdminClient({ user, metrics, orders }: Props) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <section className="admin-dashboard">
      <aside className="admin-nav">
        <Link className="admin-mark" href="/admin">AA</Link>
        <nav><Link className="active" href="/admin"><Activity /></Link><Link href="/admin/products"><Box /></Link><a href="#orders"><ShoppingBag /></a><a href="#customers"><Users /></a></nav>
        <button className="admin-avatar" onClick={logout} title="Log out">{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</button>
      </aside>
      <div className="admin-content">
        <header><div><p className="kicker"><span /> Studio dashboard</p><h1>Good morning, {user.name.split(" ")[0]}.</h1><p>Live store data and operational activity.</p></div><div className="admin-search"><Search /><input aria-label="Search dashboard" placeholder="Search orders, customers..." /></div></header>
        <section className="admin-metrics">
          <article><div><span>Orders</span><strong>{metrics.orderCount}</strong><small>Live database</small></div><ShoppingBag /></article>
          <article><div><span>Revenue</span><strong>{formatCurrency(metrics.revenue)}</strong><small>Non-cancelled orders</small></div><CircleDollarSign /></article>
          <article><div><span>Products</span><strong>{metrics.productCount}</strong><small><PackageCheck /> {metrics.lowStock} low stock</small></div><Box /></article>
          <article><div><span>Customers</span><strong>{metrics.customerCount}</strong><small><Clock3 /> Customer records</small></div><Users /></article>
        </section>
        <section className="admin-panel" id="orders"><div className="panel-head"><div><h2>Recent orders</h2><p>Submitted from the customer checkout.</p></div><Link href="/admin/products">Manage products</Link></div>
          {orders.length ? <div className="admin-table"><div className="table-row table-header"><span>Reference</span><span>Customer</span><span>Status</span><span>Total</span></div>{orders.map((order) => <div className="table-row" key={order.id}><strong>{order.id}</strong><span>{order.customer}<small>{order.email}</small></span><span><i /> {order.status}</span><strong>{formatCurrency(order.total)}</strong></div>)}</div> : <div className="admin-no-data"><ShoppingBag /><h3>No orders yet</h3><p>Orders submitted through checkout will appear here immediately.</p></div>}
        </section>
      </div>
    </section>
  );
}
