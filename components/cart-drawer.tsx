"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatCurrency } from "@/lib/data";
import { useStore } from "@/lib/store";

export function CartDrawer() {
  const { lines, cartOpen, setCartOpen, setQuantity, remove } = useStore();
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  return (
    <div className={`cart-layer ${cartOpen ? "cart-layer--open" : ""}`} aria-hidden={!cartOpen}>
      <button className="cart-scrim" onClick={() => setCartOpen(false)} aria-label="Close bag" />
      <aside className="cart-drawer" aria-label="Shopping bag">
        <div className="cart-head"><div><span>Your bag</span><small>{lines.length} thoughtful choice{lines.length === 1 ? "" : "s"}</small></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button></div>
        <div className="cart-body">
          {!lines.length ? (
            <div className="empty-bag"><ShoppingBag /><h2>Your bag is feeling light.</h2><p>Find a fragrance to make home feel warmer.</p><Link className="button button--dark" href="/shop" onClick={() => setCartOpen(false)}>Explore candles</Link></div>
          ) : lines.map(({ product, quantity }) => (
            <article className="cart-line" key={product.id}>
              <div className="cart-thumb" style={{ background: product.tone }} />
              <div className="cart-line-copy"><h3>{product.name}</h3><p>{product.subtitle}</p><strong>{formatCurrency(product.price)}</strong>
                <div className="quantity-control"><button onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Decrease quantity"><Minus /></button><span>{quantity}</span><button onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Increase quantity"><Plus /></button></div>
              </div>
              <button className="remove-line" onClick={() => remove(product.id)} aria-label={`Remove ${product.name}`}><Trash2 /></button>
            </article>
          ))}
        </div>
        {!!lines.length && <div className="cart-foot"><div className="subtotal"><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div><p>Shipping is calculated at checkout.</p><Link className="button button--dark button--full" href="/checkout" onClick={() => setCartOpen(false)}>Continue to checkout</Link></div>}
      </aside>
    </div>
  );
}
