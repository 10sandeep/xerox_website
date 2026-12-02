/**
 * Orders service — connected to Express Backend + local fallback.
 */
import type { OrderRecord, OrderStatus } from "@/types/order";
import { authService } from "./auth";
import { API_BASE, type ServiceResult } from "./integrations";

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
    // Storage may be unavailable (private mode).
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
      pincode: "751024",
      lat: 20.353,
      lng: 85.819,
    },
    paymentMethod: "cod",
    paymentStatus: "cod",
    total: 149,
    estimatedDelivery: new Date(now + 70 * 60_000).toISOString(),
    demo: true,
  };
}

export const orderService = {
  isConfigured: true,

  async createOrder(order: OrderRecord): Promise<ServiceResult<OrderRecord>> {
    const token = authService.getToken();

    if (token) {
      try {
        const itemsTotal = order.items.reduce((s, it) => s + it.price, 0);
        const platformFee = order.items.length ? 5 : 0;
        const deliveryFee = Math.max(0, order.total - itemsTotal - platformFee);

        const payload = {
          items: order.items.map((it) => ({
            fileName: it.name,
            fileKind: it.kind,
            filePath: undefined,
            pages: it.pages,
            options: it.options,
            price: it.price,
          })),
          address: order.address,
          paymentMethod: order.paymentMethod,
          itemsTotal,
          deliveryFee,
          platformFee,
          total: order.total,
        };

        const res = await fetch(`${API_BASE}/api/orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const json = await res.json().catch(() => ({}));
        if (res.ok) {
          const serverOrder = json.data as OrderRecord;
          writeAll([...readAll().filter((o) => o.id !== serverOrder.id), serverOrder]);
          return { ok: true, data: serverOrder };
        }
        return { ok: false, error: json.error || "Could not create order on server." };
      } catch (err) {
        console.warn("Server order creation failed, falling back to local:", err);
      }
    }

    // Fallback: local storage (guest or offline)
    const stored = { ...order, demo: !token };
    writeAll([...readAll().filter((o) => o.id !== order.id), stored]);
    return { ok: true, data: stored };
  },

  async getOrder(id: string): Promise<ServiceResult<OrderRecord | null>> {
    const normalized = id.trim().toUpperCase();
    if (normalized === "SAMPLE") return { ok: true, data: sampleOrder() };

    const token = authService.getToken();
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/api/orders/${normalized}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          return { ok: true, data: json.data };
        }
      } catch (err) {
        console.warn("Failed to fetch order from server:", err);
      }
    }

    // Local lookup
    return { ok: true, data: readAll().find((o) => o.id === normalized) ?? null };
  },

  async listRecent(): Promise<OrderRecord[]> {
    const token = authService.getToken();
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          return json.data;
        }
      } catch (err) {
        console.warn("Failed to list orders from server:", err);
      }
    }

    return readAll().slice(-5).reverse();
  },
};
