"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";

type StoreState = {
  lines: CartLine[];
  cartOpen: boolean;
  add: (product: Product) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  setCartOpen: (open: boolean) => void;
  clear: () => void;
};

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      lines: [],
      cartOpen: false,
      add: (product) =>
        set((state) => {
          const existing = state.lines.find((line) => line.product.id === product.id);
          const lines = existing
            ? state.lines.map((line) =>
                line.product.id === product.id ? { ...line, quantity: Math.min(line.quantity + 1, 10) } : line
              )
            : [...state.lines, { product, quantity: 1 }];
          return { lines, cartOpen: true };
        }),
      remove: (id) => set((state) => ({ lines: state.lines.filter((line) => line.product.id !== id) })),
      setQuantity: (id, quantity) =>
        set((state) => ({
          lines: state.lines
            .map((line) => (line.product.id === id ? { ...line, quantity: Math.max(0, Math.min(quantity, 10)) } : line))
            .filter((line) => line.quantity > 0)
        })),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      clear: () => set({ lines: [] })
    }),
    {
      name: "aangan-store",
      partialize: (state) => ({ lines: state.lines })
    }
  )
);
