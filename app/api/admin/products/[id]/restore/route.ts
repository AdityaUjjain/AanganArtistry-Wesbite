import { NextResponse } from "next/server";
import { audit, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireAdmin();
    const { id } = await context.params;
    const product = await db.product.update({ where: { id }, data: { deletedAt: null, status: "DRAFT" } });
    await audit("PRODUCT_RESTORED", "Product", id, undefined, user.id);
    return NextResponse.json({ data: product });
  } catch {
    return NextResponse.json({ error: "Unable to restore product." }, { status: 409 });
  }
}
