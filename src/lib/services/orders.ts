/**
 * Orders service.
 *
 * Demo mode (no Supabase): orders are saved in this browser's localStorage only.
 * They are never sent to a printing partner and their status never advances,
 * so the tracking page shows "Order placed" and nothing more.
 *
 * TODO(supabase): insert into `orders` + `order_items`, return the server ID.
 * Subscribe to status changes with Supabase Realtime (`orders:id=eq.{id}`) and
 * register an FCM token (see notifications.ts) for push updates.
 */
import type { OrderRecord, OrderStatus } from "@/types/order";
import { integrations, type ServiceResult } from "./integrations";

const KEY = "printora.demoOrders";

function readAll(): OrderRecord[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAll(orders: OrderRecord[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(orders.slice(-20)));
  } catch {
    // Storage may be unavailable (private mode). The confirmation screen still shows the ID.
  }
}

export function generateOrderId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return "PR-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const ORDER_STAGES: { status: Exclude<OrderStatus, "cancelled">; label: string; description: string }[] = [
  { status: "placed", label: "Order placed", description: "We've received your order and files." },
  { status: "accepted", label: "Accepted by printing partner", description: "A nearby partner has confirmed your order." },
  { status: "printing", label: "Printing in progress", description: "Your documents are being printed." },
  { status: "printed", label: "Printing completed", description: "Prints are checked, bound and packed." },
  { status: "out_for_delivery", label: "Out for delivery", description: "A delivery partner is on the way." },
  { status: "delivered", label: "Delivered", description: "Your prints have been delivered." },
];

/** Clearly labelled sample order for previewing the tracking UI. */
export function sampleOrder(): OrderRecord {
  const now = Date.now();
  const t = (minsAgo: number) => new Date(now - minsAgo * 60_000).toISOString();
  return {
    id: "SAMPLE",
    createdAt: t(95),
    status: "printing",
    statusHistory: [
      { status: "placed", at: t(95) },
      { status: "accepted", at: t(80) },
      { status: "printing", at: t(20) },
    ],
    items: [
      {
        name: "Sample-Lab-Record.pdf",
        kind: "pdf",
        pages: 42,
        price: 124,
        options: { type: "document", colorMode: "bw", sides: "double", paperSize: "A4", copies: 1, pageRange: "", binding: "spiral" },
      },
    ],
    address: {
      fullName: "Sample Student",
      phone: "9000000000",
      addressLine: "Room 214, Sample Hostel Block B",
      locationType: "hostel",
      pincode: "560034",
      lat: 12.9345,
      lng: 77.6186,
    },
    paymentMethod: "cod",
    paymentStatus: "cod",
    total: 149,
    estimatedDelivery: new Date(now + 70 * 60_000).toISOString(),
    demo: true,
  };
}

export const orderService = {
  isConfigured: integrations.supabase,

  async createOrder(order: OrderRecord): Promise<ServiceResult<OrderRecord>> {
    if (integrations.supabase) {
      throw new Error("TODO: insert into Supabase `orders` table");
    }
    const stored = { ...order, demo: true };
    writeAll([...readAll().filter((o) => o.id !== order.id), stored]);
    return { ok: true, data: stored };
  },

  async getOrder(id: string): Promise<ServiceResult<OrderRecord | null>> {
    const normalized = id.trim().toUpperCase();
    if (normalized === "SAMPLE") return { ok: true, data: sampleOrder() };
    if (integrations.supabase) {
      throw new Error("TODO: select from Supabase `orders` by id for the signed-in user");
    }
    return { ok: true, data: readAll().find((o) => o.id === normalized) ?? null };
  },

  async listRecent(): Promise<OrderRecord[]> {
    if (integrations.supabase) return [];
    return readAll().slice(-5).reverse();
  },
};
