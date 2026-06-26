"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/data";
import { useStore } from "@/lib/store";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const add = useStore((state) => state.add);
  return (
    <article className="product-card">
      <div className="product-media" style={{ "--tone": product.tone } as React.CSSProperties}>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <Image
          src={product.imageUrl || "/assets/candles.png"}
          alt={product.imageAlt || `${product.name} handcrafted candle`}
          fill
          priority={priority}
          sizes="(max-width: 700px) 88vw, (max-width: 1100px) 45vw, 29vw"
          style={{ objectPosition: product.imagePosition }}
        />
        <button className="quick-add" onClick={() => add(product)} aria-label={`Add ${product.name} to bag`}>
          <Plus /> <span>Quick add</span>
        </button>
      </div>
      <div className="product-copy">
        <div><h3>{product.name}</h3><p>{product.subtitle}</p></div>
        <strong>{formatCurrency(product.price)}</strong>
      </div>
    </article>
  );
}
