import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || password.length < 12) {
  throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters before seeding.");
}

const passwordHash = await bcrypt.hash(password, 12);
await db.user.upsert({
  where: { email },
  update: { passwordHash, active: true },
  create: { email, name: "Pushpa Singh", passwordHash, role: "SUPER_ADMIN" }
});

const products = [
  ["Gulab Dawn", "gulab-dawn", "AA-GD-001", 899, "Rose · Sandalwood", "42 hours", "14% 62%", "#c95c63"],
  ["Aam Bageecha", "aam-bageecha", "AA-AB-002", 749, "Mango blossom · Leaf", "36 hours", "34% 30%", "#d5a72e"],
  ["Shaam Ki Chai", "shaam-ki-chai", "AA-SC-003", 999, "Cardamom · Vanilla", "48 hours", "54% 48%", "#a9673f"],
  ["Chandni", "chandni", "AA-CH-004", 649, "Jasmine · White musk", "28 hours", "76% 30%", "#9b8aaa"],
  ["Mitti", "mitti", "AA-MI-005", 849, "Petrichor · Cedar", "40 hours", "87% 66%", "#7f684c"],
  ["Rangoli Lights", "rangoli-lights", "AA-RL-006", 449, "Mixed festive fragrances", "6 × 5 hours", "62% 74%", "#e36b3f"]
];

for (const [name, slug, sku, price, fragrance, burnTime, imagePosition, tone] of products) {
  await db.product.upsert({
    where: { slug },
    update: {},
    create: {
      name,
      slug,
      sku,
      shortDescription: `Handcrafted ${name} candle by Aangan Artistry.`,
      description: `A premium handcrafted candle from Aangan Artistry, thoughtfully poured in small batches by Pushpa Singh.`,
      price,
      fragrance,
      material: "Premium wax blend",
      burnTime,
      stockQuantity: 20,
      status: "ACTIVE",
      featured: true,
      imageAlt: `${name} handcrafted candle`,
      imagePosition,
      tone
    }
  });
}

await db.siteContent.upsert({
  where: { key: "home.hero" },
  update: {},
  create: { key: "home.hero", value: JSON.stringify({ title: "Premium Candles", tagline: "HANDCRAFTED WITH LOVE" }), publishedAt: new Date() }
});

await db.$disconnect();
