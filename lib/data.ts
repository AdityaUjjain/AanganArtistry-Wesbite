import type { Product } from "@/lib/types";

export const products: Product[] = [
  {
    id: "gulab-dawn",
    name: "Gulab Dawn",
    subtitle: "Rose · Sandalwood",
    description: "A softly floral jar candle with rose petals, warm sandalwood and a lingering amber finish.",
    price: 899,
    category: "Jar",
    fragrance: "Floral",
    burnTime: "42 hours",
    tone: "#c95c63",
    badge: "Bestseller",
    imagePosition: "14% 62%"
  },
  {
    id: "aam-bageecha",
    name: "Aam Bageecha",
    subtitle: "Mango blossom · Leaf",
    description: "Green mango leaves and delicate blossom, inspired by long summer afternoons in Bihar.",
    price: 749,
    category: "Jar",
    fragrance: "Fresh",
    burnTime: "36 hours",
    tone: "#d5a72e",
    badge: "New",
    imagePosition: "34% 30%"
  },
  {
    id: "shaam-ki-chai",
    name: "Shaam Ki Chai",
    subtitle: "Cardamom · Vanilla",
    description: "Comforting cardamom, creamy vanilla and a trace of black tea for slow, familiar evenings.",
    price: 999,
    category: "Gift set",
    fragrance: "Warm",
    burnTime: "48 hours",
    tone: "#a9673f",
    imagePosition: "54% 48%"
  },
  {
    id: "chandni",
    name: "Chandni",
    subtitle: "Jasmine · White musk",
    description: "Night-blooming jasmine and sheer musk in an elegant hand-poured sculptural candle.",
    price: 649,
    category: "Sculptural",
    fragrance: "Floral",
    burnTime: "28 hours",
    tone: "#9b8aaa",
    badge: "Limited",
    imagePosition: "76% 30%"
  },
  {
    id: "mitti",
    name: "Mitti",
    subtitle: "Petrichor · Cedar",
    description: "The scent of first rain on dry earth, grounded with cedarwood and vetiver.",
    price: 849,
    category: "Jar",
    fragrance: "Woody",
    burnTime: "40 hours",
    tone: "#7f684c",
    imagePosition: "87% 66%"
  },
  {
    id: "rangoli-lights",
    name: "Rangoli Lights",
    subtitle: "Six festive tealights",
    description: "A joyful set of jewel-toned tealights for dining tables, celebrations and thoughtful gifts.",
    price: 449,
    category: "Tealight",
    fragrance: "Mixed",
    burnTime: "6 × 5 hours",
    tone: "#e36b3f",
    imagePosition: "62% 74%"
  }
];

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
