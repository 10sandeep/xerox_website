import { collection, doc, getDoc, getDocs, orderBy, query, setDoc, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { authService } from "./auth";
import type { OrderRecord, OrderStatus } from "@/types/order";
import type { ServiceResult } from "./integrations";

const KEY = "printora.demoOrders";
const ORDERS_COL = "orders";

function readLocal(): OrderRecord[] {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(orders: OrderRecord[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(orders.slice(-20)));
  } catch {}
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

/** Compute fee breakdown for an order. */
export function computeFees(order: OrderRecord) {
  const itemsTotal = order.items.reduce((s, it) => s + it.price, 0);
  const platformFee = order.items.length ? 5 : 0;
  const deliveryFee = Math.max(0, order.total - itemsTotal - platformFee);
  return { itemsTotal, platformFee, deliveryFee };
}

export const orderService = {
  isConfigured: true,

  async createOrder(order: OrderRecord): Promise<ServiceResult<OrderRecord>> {
    const user = authService.getUser();
    const fees = computeFees(order);

    const record: OrderRecord & {
      userId?: string;
      userEmail?: string;
      itemsTotal: number;
      platformFee: number;
      deliveryFee: number;
    } = {
      ...order,
      ...(user ? { userId: user.id, userEmail: user.email } : {}),
      ...fees,
      demo: !user,
    };

    // Save to Firestore (authenticated users only)
    // 5-second timeout guards against Firestore not being enabled in Firebase Console
    if (user) {
      try {
        await Promise.race([
          setDoc(doc(db, ORDERS_COL, record.id), { ...record }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Firestore timeout")), 5000)
          ),
        ]);
        writeLocal([...readLocal().filter((o) => o.id !== record.id), record]);
        return { ok: true, data: record };
      } catch (err) {
        console.warn("Firestore write failed, falling back to local:", err);
      }
    }

    // Guest / fallback: localStorage only
    writeLocal([...readLocal().filter((o) => o.id !== order.id), record]);
    return { ok: true, data: record };
  },

  async getOrder(id: string): Promise<ServiceResult<OrderRecord | null>> {
    const normalized = id.trim().toUpperCase();
    if (normalized === "SAMPLE") return { ok: true, data: sampleOrder() };

    // Try Firestore first
    try {
      const snap = await getDoc(doc(db, ORDERS_COL, normalized));
      if (snap.exists()) return { ok: true, data: snap.data() as OrderRecord };
    } catch {}

    // Local fallback
    return { ok: true, data: readLocal().find((o) => o.id === normalized) ?? null };
  },

  async listRecent(): Promise<OrderRecord[]> {
    const user = authService.getUser();
    if (!user) return readLocal().slice(-5).reverse();

    try {
      const q = query(
        collection(db, ORDERS_COL),
        where("userId", "==", user.id),
        orderBy("createdAt", "desc"),
      );
      const snap = await getDocs(q);
      if (!snap.empty) return snap.docs.map((d) => d.data() as OrderRecord);
    } catch {}

    return readLocal().slice(-5).reverse();
  },
};
