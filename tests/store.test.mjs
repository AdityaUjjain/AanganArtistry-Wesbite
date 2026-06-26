import test from "node:test";
import assert from "node:assert/strict";
import { calculateOrderTotals, normaliseCart } from "../store-core.mjs";

test("normaliseCart rejects malformed lines", () => {
  const cart = normaliseCart([
    { id: 1, name: "Candle", price: 499, quantity: 2 },
    { id: 2, name: "", price: 100, quantity: 1 },
    { id: 3, name: "Invalid", price: -1, quantity: 1 }
  ]);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
});

test("calculateOrderTotals applies free shipping threshold", () => {
  assert.deepEqual(calculateOrderTotals([{ id: 1, name: "Candle", price: 600, quantity: 2 }]), {
    subtotal: 1200,
    shipping: 0,
    total: 1200
  });
  assert.equal(calculateOrderTotals([{ id: 1, name: "Candle", price: 499, quantity: 1 }]).shipping, 99);
});
