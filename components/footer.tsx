import Link from "next/link";
import { AtSign, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-intro">
          <Logo inverse />
          <p>Handcrafted candles made with warmth, colour and stories from the heart of Bihar.</p>
          <div className="social-row"><AtSign /><Mail /></div>
        </div>
        <div><h3>Explore</h3><Link href="/shop">All candles</Link><Link href="/shop#custom-candles">Custom candle</Link><Link href="/#about">Our story</Link></div>
        <div><h3>Care</h3><a href="#">Candle care</a><a href="#">Shipping</a><a href="#">Returns</a><a href="#">Contact</a></div>
        <div className="footer-location"><h3>From our aangan</h3><p><MapPin /> Arrah, Bihar, India</p><small>Handcrafted by Pushpa Singh</small></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Aangan Artistry</span><span>Privacy · Terms</span></div>
    </footer>
  );
}
