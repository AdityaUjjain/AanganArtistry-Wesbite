import type { Metadata, Viewport } from "next";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/outfit/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aanganartistry.com"),
  title: { default: "Aangan Artistry — Handcrafted Candles", template: "%s · Aangan Artistry" },
  description: "Small-batch candles handcrafted by Pushpa Singh in Bihar, India.",
  openGraph: {
    title: "Aangan Artistry",
    description: "Hand-poured candles inspired by Indian homes, gardens and rituals.",
    images: ["/assets/candles.png"]
  }
};

export const viewport: Viewport = { themeColor: "#f5efe3", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <Header />
        <main id="content">{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
