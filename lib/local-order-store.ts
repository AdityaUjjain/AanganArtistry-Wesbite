import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type LocalOrderLine = {
  product: {
    id: string;
    name: string;
    subtitle: string;
    price: number;
  };
  quantity: number;
};

export type LocalOrder = {
  id: string;
  customer: {
    name: string;
    email: string;
    deliveryScope: "National" | "International";
    country: string;
    state: string;
    postalCode: string;
    phonePrefix: string;
    phoneNumber: string;
    phone: string;
    address: string;
  };
  lines: LocalOrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  shippingAddress: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
};

const storePath = path.join(process.cwd(), "data", "orders.json");

async function readOrders() {
  try {
    const content = await readFile(storePath, "utf8");
    return JSON.parse(content) as LocalOrder[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeOrders(orders: LocalOrder[]) {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, `${JSON.stringify(orders, null, 2)}\n`, "utf8");
}

export async function saveLocalOrder(order: Omit<LocalOrder, "createdAt" | "updatedAt">) {
  const orders = await readOrders();
  const now = new Date().toISOString();
  const saved = { ...order, createdAt: now, updatedAt: now };
  orders.unshift(saved);
  await writeOrders(orders);
  return saved;
}

export async function getLocalOrder(id: string) {
  const orders = await readOrders();
  return orders.find((order) => order.id === id) ?? null;
}

export async function markLocalOrderPaid(input: {
  orderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const orders = await readOrders();
  const index = orders.findIndex((order) => order.id === input.orderId);
  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    status: "CONFIRMED",
    paymentStatus: "PAID",
    razorpayPaymentId: input.razorpayPaymentId,
    razorpaySignature: input.razorpaySignature,
    updatedAt: new Date().toISOString()
  };
  await writeOrders(orders);
  return orders[index];
}

export async function attachLocalRazorpayOrder(orderId: string, razorpayOrderId: string) {
  const orders = await readOrders();
  const index = orders.findIndex((order) => order.id === orderId);
  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    razorpayOrderId,
    updatedAt: new Date().toISOString()
  };
  await writeOrders(orders);
  return orders[index];
}

export async function markLocalOrderFailed(orderId: string, reason?: string) {
  const orders = await readOrders();
  const index = orders.findIndex((order) => order.id === orderId);
  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    paymentStatus: "FAILED",
    failureReason: reason,
    updatedAt: new Date().toISOString()
  };
  await writeOrders(orders);
  return orders[index];
}
