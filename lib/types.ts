export type Product = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  category: "Jar" | "Sculptural" | "Tealight" | "Gift set";
  fragrance: string;
  burnTime: string;
  tone: string;
  badge?: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition: string;
};

export type CartLine = {
  product: Product;
  quantity: number;
};

export type OrderRequest = {
  id: string;
  createdAt: string;
  status: "New" | "Contacted" | "Confirmed";
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  lines: CartLine[];
  total: number;
};
