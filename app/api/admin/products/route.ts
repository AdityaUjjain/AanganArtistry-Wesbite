import { NextRequest, NextResponse } from "next/server";
import { audit, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { productSchema } from "@/lib/product-schema";
import { logServerError, serviceUnavailable } from "@/lib/runtime";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const query = request.nextUrl.searchParams.get("q")?.trim();
    const products = await db.product.findMany({
      where: {
        ...(query ? { OR: [{ name: { contains: query } }, { sku: { contains: query } }, { fragrance: { contains: query } }] } : {})
      },
      orderBy: { updatedAt: "desc" }
    });
    return NextResponse.json({ data: products });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-products-list", error);
    return serviceUnavailable("Unable to load products.");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin();
    const input = productSchema.safeParse(await request.json());
    if (!input.success) return NextResponse.json({ error: "Validation failed", issues: input.error.flatten() }, { status: 400 });
    const product = await db.product.create({ data: input.data });
    await audit("PRODUCT_CREATED", "Product", product.id, { sku: product.sku }, user.id);
    return NextResponse.json({ data: product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    logServerError("admin-product-create", error);
    return serviceUnavailable("Unable to create product.");
  }
}
