import { NextResponse } from "next/server";
import { audit, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { productSchema } from "@/lib/product-schema";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  try {
    const user = await requireAdmin();
    const { id } = await context.params;
    const input = productSchema.safeParse(await request.json());
    if (!input.success) return NextResponse.json({ error: "Validation failed", issues: input.error.flatten() }, { status: 400 });
    const before = await db.product.findUniqueOrThrow({ where: { id } });
    const product = await db.product.update({ where: { id }, data: input.data });
    await audit("PRODUCT_UPDATED", "Product", id, { previousPrice: before.price, price: product.price }, user.id);
    return NextResponse.json({ data: product });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-product-update", error);
    return serviceUnavailable("Unable to update product.");
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireAdmin();
    const { id } = await context.params;
    const product = await db.product.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
    await audit("PRODUCT_ARCHIVED", "Product", id, { sku: product.sku }, user.id);
    return NextResponse.json({ data: product });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-product-archive", error);
    return serviceUnavailable("Unable to archive product.");
  }
}
