export const ORDER_STORAGE_KEY = "aanganArtistryOrders";
export const CART_STORAGE_KEY = "aanganArtistryCart";

export function normaliseCart(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) =>
      Number.isFinite(Number(item?.id)) &&
      typeof item?.name === "string" &&
      item.name.trim().length > 0 &&
      Number.isFinite(Number(item?.price)) &&
      Number(item.price) >= 0 &&
      Number.isInteger(Number(item?.quantity)) &&
      Number(item.quantity) > 0
    )
    .map((item) => ({
      id: Number(item.id),
      variationId: item.variationId == null ? null : Number(item.variationId),
      name: item.name.trim().slice(0, 120),
      variation: typeof item.variation === "string" ? item.variation.trim().slice(0, 80) : null,
      price: Number(item.price),
      quantity: Math.min(Number(item.quantity), 20)
    }));
}

export function calculateOrderTotals(cart) {
  const subtotal = normaliseCart(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 99;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function createOrderId(now = new Date()) {
  const day = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().slice(0, 6);
  return `AA-${day}-${suffix}`;
}
