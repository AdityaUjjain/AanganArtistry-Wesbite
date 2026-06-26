import type { Product as DbProduct } from "@prisma/client";
import { products as fallbackProducts } from "@/lib/data";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/runtime";
import type { Product } from "@/lib/types";

export function toStoreProduct(product: DbProduct): Product {
  return {
    id: product.id,
    name: product.name,
    subtitle: product.fragrance,
    description: product.shortDescription,
    price: product.discountPrice ?? product.price,
    category: product.name.toLowerCase().includes("tea") ? "Tealight" : product.name.toLowerCase().includes("jar") ? "Jar" : "Sculptural",
    fragrance: product.fragrance,
    burnTime: product.burnTime,
    tone: product.tone,
    badge: product.bestSeller ? "Bestseller" : product.newArrival ? "New" : product.limitedEdition ? "Limited" : undefined,
    imageUrl: product.imageUrl,
    imageAlt: product.imageAlt,
    imagePosition: product.imagePosition
  };
}

export async function getStoreProducts() {
  try {
    const rows = await db.product.findMany({
      where: { status: "ACTIVE", deletedAt: null, OR: [{ publishDate: null }, { publishDate: { lte: new Date() } }] },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }]
    });
    return rows.map(toStoreProduct);
  } catch (error) {
    logServerError("store-products", error);
    return fallbackProducts;
  }
}
