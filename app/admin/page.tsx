import { redirect } from "next/navigation";
import { AdminClient } from "@/components/admin-client";
import { AdminServiceError } from "@/components/admin-service-error";
import { getAuthUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/runtime";

export const metadata = { title: "Studio dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getAuthUser();
  if (!user) redirect("/admin/login");
  let dashboard;
  try {
    dashboard = await Promise.all([
    db.product.count({ where: { deletedAt: null } }),
    db.product.count({ where: { deletedAt: null, status: "ACTIVE", stockQuantity: { lte: 5 } } }),
    db.order.count(),
    db.customer.count(),
    db.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
    db.order.findMany({ take: 8, orderBy: { createdAt: "desc" }, include: { customer: true } })
    ]);
  } catch (error) {
    logServerError("admin-dashboard", error);
    return <AdminServiceError />;
  }
  const [productCount, lowStock, orderCount, customerCount, revenue, recentOrders] = dashboard;
  return <AdminClient user={user} metrics={{ productCount, lowStock, orderCount, customerCount, revenue: revenue._sum.total ?? 0 }} orders={recentOrders.map((order) => ({ id: order.id, customer: order.customer.name, email: order.customer.email, status: order.status, total: order.total }))} />;
}
