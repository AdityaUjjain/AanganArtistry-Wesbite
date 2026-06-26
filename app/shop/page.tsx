import Link from "next/link";
import { ArrowDown, Flame } from "lucide-react";
import { CustomCandleBuilder } from "@/components/custom-candle-builder";
import { ProductCard } from "@/components/product-card";
import { getStoreProducts } from "@/lib/products";

export const metadata = { title: "Premium handcrafted candles" };
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getStoreProducts();
  return (
    <>
      <section className="shop-original-hero">
        <div className="container">
          <Flame />
          <h1><span>Premium Candles</span><small>HANDCRAFTED WITH LOVE</small></h1>
          <p>Discover artisanal candles made with quality wax and carefully selected fragrances. Or create one that is uniquely yours.</p>
          <div className="hero-buttons"><Link className="btn btn-primary" href="#custom-candles">Design Custom Candle</Link><Link className="btn btn-secondary" href="#ready-made">Shop Ready-Made <ArrowDown /></Link></div>
        </div>
      </section>
      <CustomCandleBuilder />
      <section className="ready-made" id="ready-made">
        <div className="container">
          <h2>Ready-Made Collection</h2><p className="section-subtitle">Beautifully handcrafted candles ready for your home or gifting</p>
          <div className="catalogue-toolbar"><div><button className="active">All Candles</button><button>Jar</button><button>Pillar</button><button>Tea Lights</button></div><select aria-label="Sort candles"><option>Featured</option><option>Price: Low to High</option><option>Price: High to Low</option></select></div>
          <div className="product-grid product-grid--shop">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>
    </>
  );
}
