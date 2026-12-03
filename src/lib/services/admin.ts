import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { OrderRecord, OrderStatus } from "@/types/order";

export interface AdminStats {
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  printingRevenue: number;
  deliveryRevenue: number;
  platformRevenue: number;
  byStatus: Record<string, number>;
  byPaymentMethod: Record<string, number>;
  byPaymentStatus: Record<string, { count: number; revenue: number }>;
  recentOrders: OrderRecord[];
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  createdAt: string;
  lastSignIn: string;
  orderCount: number;
  totalSpent: number;
  disabled: boolean;
}

function checkAccess(): { ok: true; email: string } | { ok: false; error: string } {
  const user = auth.currentUser;
  if (!user?.email) return { ok: false, error: "Not authenticated" };
  const email = user.email.toLowerCase();
  const admin = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  const partner = (process.env.NEXT_PUBLIC_PARTNER_EMAILS ?? "")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!admin.includes(email) && !partner.includes(email)) {
    return { ok: false, error: "Forbidden" };
  }
  return { ok: true, email };
}

async function freshToken(): Promise<string | null> {
  try { return await auth.currentUser?.getIdToken() ?? null; } catch { return null; }
}

export const adminService = {
  async getOrders(
    status?: string,
    userId?: string,
    limitCount = 200,
  ): Promise<{ ok: boolean; data?: OrderRecord[]; error?: string }> {
    const access = checkAccess();
    if (!access.ok) return access;

    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(limitCount));
      const snap = await getDocs(q);
      let orders = snap.docs.map((d) => d.data() as OrderRecord);

      if (status && status !== "all") orders = orders.filter((o) => o.status === status);
      if (userId) orders = orders.filter((o) => (o as unknown as Record<string, unknown>).userId === userId);

      return { ok: true, data: orders };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getOrder(id: string): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    const access = checkAccess();
    if (!access.ok) return access;

    try {
      const snap = await getDoc(doc(db, "orders", id.trim().toUpperCase()));
      if (!snap.exists()) return { ok: false, error: "Order not found" };
      return { ok: true, data: snap.data() as OrderRecord };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async updateStatus(
    id: string,
    newStatus: OrderStatus,
  ): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    const access = checkAccess();
    if (!access.ok) return access;

    try {
      const ref = doc(db, "orders", id.trim().toUpperCase());
      await updateDoc(ref, {
        status: newStatus,
        statusHistory: arrayUnion({ status: newStatus, at: new Date().toISOString() }),
      });
      const updated = await getDoc(ref);
      return { ok: true, data: updated.data() as OrderRecord };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getStats(): Promise<{ ok: boolean; data?: AdminStats; error?: string }> {
    const result = await this.getOrders(undefined, undefined, 500);
    if (!result.ok) return { ok: false, error: result.error };

    const orders = result.data ?? [];
    const byStatus: Record<string, number> = {};
    const byPaymentMethod: Record<string, number> = {};
    const byPaymentStatus: Record<string, { count: number; revenue: number }> = {};
    const userIds = new Set<string>();

    let totalRevenue = 0;
    let printingRevenue = 0;
    let deliveryRevenue = 0;
    let platformRevenue = 0;

    for (const o of orders) {
      const r = o as OrderRecord & {
        userId?: string;
        itemsTotal?: number;
        deliveryFee?: number;
        platformFee?: number;
      };

      totalRevenue += o.total ?? 0;
      printingRevenue += r.itemsTotal ?? 0;
      deliveryRevenue += r.deliveryFee ?? 0;
      platformRevenue += r.platformFee ?? 0;

      byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
      byPaymentMethod[o.paymentMethod] = (byPaymentMethod[o.paymentMethod] ?? 0) + 1;

      const ps = o.paymentStatus ?? "unknown";
      if (!byPaymentStatus[ps]) byPaymentStatus[ps] = { count: 0, revenue: 0 };
      byPaymentStatus[ps].count += 1;
      byPaymentStatus[ps].revenue += o.total ?? 0;

      if (r.userId) userIds.add(r.userId);
    }

    return {
      ok: true,
      data: {
        totalOrders: orders.length,
        totalUsers: userIds.size,
        totalRevenue,
        printingRevenue,
        deliveryRevenue,
        platformRevenue,
        byStatus,
        byPaymentMethod,
        byPaymentStatus,
        recentOrders: orders.slice(0, 10),
      },
    };
  },

  async getUsers(): Promise<{ ok: boolean; data?: AdminUser[]; error?: string }> {
    try {
      const token = await freshToken();
      if (!token) return { ok: false, error: "Not authenticated" };
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch users" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },
};
