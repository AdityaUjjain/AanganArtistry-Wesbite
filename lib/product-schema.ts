import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140),
  sku: z.string().trim().min(2).max(60),
  shortDescription: z.string().trim().min(10).max(240),
  description: z.string().trim().min(20).max(5000),
  price: z.coerce.number().int().min(0).max(10_000_000),
  discountPrice: z.coerce.number().int().min(0).max(10_000_000).nullable().optional(),
  fragrance: z.string().trim().min(2).max(80),
  material: z.string().trim().min(2).max(80),
  burnTime: z.string().trim().min(2).max(80),
  stockQuantity: z.coerce.number().int().min(0).max(1_000_000),
  minimumStock: z.coerce.number().int().min(0).max(100_000),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  featured: z.coerce.boolean().default(false),
  bestSeller: z.coerce.boolean().default(false),
  limitedEdition: z.coerce.boolean().default(false),
  newArrival: z.coerce.boolean().default(false),
  metaTitle: z.string().trim().max(70).optional().default(""),
  metaDescription: z.string().trim().max(170).optional().default(""),
  tags: z.string().trim().max(500).optional().default(""),
  imageUrl: z.string().trim().min(1).max(500),
  imageAlt: z.string().trim().min(3).max(160),
  imagePosition: z.string().trim().max(40).default("50% 50%"),
  tone: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#F4A261")
});

export type ProductInput = z.infer<typeof productSchema>;
