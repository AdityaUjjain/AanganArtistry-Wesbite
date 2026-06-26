"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { useStore } from "@/lib/store";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const lines = useStore((state) => state.lines);
  const setCartOpen = useStore((state) => state.setCartOpen);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <>
      <div className="announcement">
        <span>Small-batch candles, hand-poured in India</span>
        <span>Complimentary delivery over ₹999</span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            {menuOpen ? <X /> : <Menu />}
          </button>
          <Logo iconOnly />
          <nav className={`main-nav ${menuOpen ? "main-nav--open" : ""}`} aria-label="Main navigation">
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/shop" onClick={() => setMenuOpen(false)}>Candles</Link>
            <Link href="/#about" onClick={() => setMenuOpen(false)}>About</Link>
            <Link href="/#contact" onClick={() => setMenuOpen(false)}>Contact</Link>
          </nav>
          <div className="header-actions">
            <Link className="icon-button desktop-only" href="/shop" aria-label="Search products"><Search /></Link>
            <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag with ${count} items`}>
              <ShoppingBag />
              <span>Bag</span>
              <b>{count}</b>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
