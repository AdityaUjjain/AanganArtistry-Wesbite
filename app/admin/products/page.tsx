import { redirect } from "next/navigation";
import { ProductManager } from "@/components/product-manager";
import { getAuthUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/runtime";

export const metadata = { title: "Product management", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  if (!(await getAuthUser())) redirect("/admin/login");
  const products = await db.product.findMany({ orderBy: { updatedAt: "desc" } }).catch((error) => {
    logServerError("admin-products-page", error);
    return [];
  });
  return <ProductManager initialProducts={products.map((product) => ({ ...product, publishDate: product.publishDate?.toISOString() ?? null, deletedAt: product.deletedAt?.toISOString() ?? null, createdAt: product.createdAt.toISOString(), updatedAt: product.updatedAt.toISOString() }))} />;
}
