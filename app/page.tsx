import Image from "next/image";
import Link from "next/link";
import { Clock3, Flame, Gift, Heart, Leaf, Palette, ShieldCheck, Sparkles, Star } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { getStoreProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getStoreProducts();
  return (
    <>
      <section className="original-hero">
        <div className="container original-hero-inner">
          <div className="original-hero-copy">
            <h1><span>Premium Candles</span><small>HANDCRAFTED WITH LOVE</small></h1>
            <p className="hero-subtitle">From the heart of Arrah to homes across India</p>
            <p className="hero-description">Discover vibrant, aromatic candles handcrafted with premium wax, carefully selected fragrances and Pushpa Singh&apos;s unmistakable creative warmth.</p>
            <div className="hero-buttons"><Link className="btn btn-primary" href="/shop#custom-candles">Design Custom Candle</Link><Link className="btn btn-secondary" href="/shop">Shop Ready-Made</Link></div>
          </div>
          <div className="original-hero-image">
            <div className="candle-photo"><Image src="/assets/candles.png" alt="Colourful handcrafted Aangan Artistry candles" fill priority sizes="(max-width: 800px) 90vw, 42vw" /></div>
            <div className="floating-card floating-card--one"><Flame /><span>Hand-poured</span></div>
            <div className="floating-card floating-card--two"><Sparkles /><span>Made to order</span></div>
          </div>
        </div>
      </section>

      <section className="about-original" id="about">
        <div className="container about-original-grid">
          <div>
            <h2>The Pushpa Singh Story</h2>
            <h3>FROM ARRAH TO THE WORLD</h3>
            <p>Originally from Arrah, Bihar, Pushpa Singh&apos;s journey across India shaped her creative vision. Her passion for handmade craft began while creating DIY activities as a playgroup teacher and grew through encouragement from the AFWWA community.</p>
            <p>Today, she pours that curiosity, cultural exposure and care into every Aangan Artistry candle—each one made to bring colour, fragrance and a feeling of home into everyday spaces.</p>
            <blockquote>“I don&apos;t just make candles—I create experiences. Every colour, fragrance and flame carries my passion.”</blockquote>
            <div className="mini-achievements">
              <article><Palette /><h4>Custom Artistry</h4><p>Shape, wax, colour and fragrance chosen by you</p></article>
              <article><Flame /><h4>Small Batch</h4><p>Every candle is carefully poured and finished by hand</p></article>
            </div>
          </div>
          <aside className="profile-card-original">
            <div className="profile-glow"><Flame /></div>
            <h3>Pushpa Singh</h3><p>Candle Artisan & Entrepreneur</p>
            <div><span><strong>1000+</strong>Happy customers</span><span><strong>100%</strong>Handcrafted</span></div>
          </aside>
        </div>
      </section>

      <section className="candle-marketplace">
        <div className="container">
          <h2>Aangan Artistry Candles</h2><p className="section-subtitle">Handcrafted glow for quiet evenings, celebrations and meaningful gifts</p>
          <div className="featured-candle">
            <div className="featured-image"><Image src="/assets/candles.png" alt="Aangan Artistry candle collection" fill sizes="(max-width: 800px) 100vw, 40vw" /></div>
            <div><h3>Handcrafted Candle Collection</h3><p>Vibrant, aromatic candles that bring warmth and ambience to every space. Choose a ready-made favourite or build a candle that is completely your own.</p>
              <ul><li>Premium wax options</li><li>Long, clean burn</li><li>Custom colours and fragrances</li><li>Personalised gifting available</li></ul>
              <div className="hero-buttons"><Link className="btn btn-marketplace" href="/shop">Shop Candles</Link><Link className="btn btn-secondary" href="/shop#custom-candles">Create Your Own</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-products container">
        <h2>Customer Favourites</h2><p className="section-subtitle">Ready-made candles, each available in thoughtfully selected fragrances</p>
        <div className="product-grid">{products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}</div>
        <div className="center-action"><Link className="btn btn-primary" href="/shop">View All Candles</Link></div>
      </section>

      <section className="why-original">
        <div className="container"><h2>Why Choose Aangan Artistry</h2>
          <div className="features-grid-original">
            <article><Heart /><h3>Authentic Craftsmanship</h3><p>Every candle is personally crafted and checked by Pushpa.</p></article>
            <article><Leaf /><h3>Thoughtful Materials</h3><p>Multiple quality wax options and carefully selected fragrances.</p></article>
            <article><Clock3 /><h3>Made for Your Moment</h3><p>From everyday calm to gifting and celebrations.</p></article>
            <article><ShieldCheck /><h3>Personal Service</h3><p>Custom orders are reviewed and confirmed directly.</p></article>
          </div>
        </div>
      </section>

      <section className="testimonials-original">
        <div className="container"><h2>Customer Experiences</h2><div className="testimonial-grid-original">
          {[
            ["The custom rose candle was exactly the colour I imagined. Beautifully finished and packed with so much care.", "PRIYA SHARMA · MUMBAI"],
            ["The fragrance fills the room without feeling overpowering. You can feel the handmade quality.", "ANJALI GUPTA · DELHI"],
            ["I ordered a set for Diwali gifting and every recipient loved it. Pushpa made the whole process personal.", "SUNITA DEVI · PATNA"]
          ].map(([quote, name]) => <article key={name}><div>{[1,2,3,4,5].map((star) => <Star key={star} fill="currentColor" />)}</div><p>“{quote}”</p><strong>{name}</strong></article>)}
        </div></div>
      </section>

      <section className="contact-original" id="contact">
        <div className="container"><h2>Connect With Pushpa</h2><p className="section-subtitle">Have a candle idea, gifting requirement or bulk order?</p>
          <div className="contact-original-grid">
            <div><article><Gift /><div><h3>Custom & Gift Orders</h3><p>Share your occasion, colours and fragrance ideas.</p></div></article><article><Flame /><div><h3>Candle Guidance</h3><p>We&apos;ll help you choose the right wax, shape and scent.</p></div></article></div>
            <form><input placeholder="YOUR NAME" required /><input type="email" placeholder="YOUR EMAIL" required /><select defaultValue=""><option value="" disabled>SELECT ENQUIRY</option><option>Custom candle</option><option>Ready-made candle</option><option>Bulk or gifting order</option></select><textarea rows={5} placeholder="YOUR MESSAGE OR CANDLE REQUIREMENTS..." required /><button className="btn btn-primary" type="submit">Send Message</button></form>
          </div>
        </div>
      </section>
    </>
  );
}
