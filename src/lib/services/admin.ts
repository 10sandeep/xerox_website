import { auth } from "@/lib/firebase";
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
  dailyOrders: { date: string; orders: number; revenue: number }[];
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

async function authHeader(): Promise<Record<string, string>> {
  try {
    const token = await auth.currentUser?.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export const adminService = {
  async getStats(): Promise<{ ok: boolean; data?: AdminStats; error?: string }> {
    try {
      const res = await fetch("/api/admin/stats", { headers: await authHeader() });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch stats" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getOrders(
    status?: string,
    userId?: string,
    limit = 200,
  ): Promise<{ ok: boolean; data?: OrderRecord[]; error?: string }> {
    try {
      const q = new URLSearchParams();
      if (status && status !== "all") q.set("status", status);
      if (userId) q.set("userId", userId);
      q.set("limit", String(limit));

      const res = await fetch(`/api/admin/orders?${q}`, { headers: await authHeader() });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch orders" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getOrder(id: string): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    try {
      const res = await fetch(`/api/admin/orders/${id.trim().toUpperCase()}`, {
        headers: await authHeader(),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Order not found" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async updateStatus(
    id: string,
    newStatus: OrderStatus,
  ): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    try {
      const res = await fetch(`/api/admin/orders/${id.trim().toUpperCase()}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to update status" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getUsers(): Promise<{ ok: boolean; data?: AdminUser[]; error?: string }> {
    try {
      const res = await fetch("/api/admin/users", { headers: await authHeader() });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch users" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },
};
