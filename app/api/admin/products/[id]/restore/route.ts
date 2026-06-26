import { NextResponse } from "next/server";
import { audit, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireAdmin();
    const { id } = await context.params;
    const product = await db.product.update({ where: { id }, data: { deletedAt: null, status: "DRAFT" } });
    await audit("PRODUCT_RESTORED", "Product", id, undefined, user.id);
    return NextResponse.json({ data: product });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-product-restore", error);
    return serviceUnavailable("Unable to restore product.");
  }
}
